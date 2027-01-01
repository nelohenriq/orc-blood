// Light becomes colours of the screen: glow, exposure, tone curve. How bright a pixel looks goes into alpha, for
// edges.wgsl. Behind frame.wgsl and tone.wgsl. After a change: node kit/plain/make-shader.mjs

@group(1) @binding(0) var light: texture_2d<f32>;
@group(1) @binding(1) var glow: texture_2d<f32>;
@group(1) @binding(2) var smooth_: sampler;

@group(2) @binding(0) var depth_picture: texture_depth_2d;

struct Spot {
  @builtin(position) at: vec4f,
  @location(0) uv: vec2f,
}

@vertex fn vs(@builtin(vertex_index) i: u32) -> Spot {
  // one triangle over the whole picture; uv from the top left
  let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u));
  return Spot(vec4f(p * 2.0 - 1.0, 0.0, 1.0), vec2f(p.x, 1.0 - p.y));
}

fn on_screen(c: vec3f) -> vec3f { return select(1.055 * pow(c, vec3f(1.0 / 2.4)) - 0.055, c * 12.92, c < vec3f(0.0031308)); }

// How much of what is seen here stands still while the eye goes on, and where it was on the picture a moment before.
fn stands(uv: vec2f) -> vec4f {
  let size = vec2f(textureDimensions(depth_picture));
  let deep = textureLoad(depth_picture, clamp(vec2i(uv * size), vec2i(0), vec2i(size) - 1), 0);
  let far = min(frame.matrix[3].z / max(deep, 0.0000001), 60000.0);
  let place = (frame.ahead.xyz + frame.right.xyz * (uv.x * 2.0 - 1.0) + frame.up.xyz * (1.0 - uv.y * 2.0)) * far;
  var still = 1.0;
  for (var i = 0; i < 4; i++) {
    let k = frame.blur_keeps[i];
    if (k.w > 0.0) { still *= smoothstep(k.w * 0.92, k.w * 1.1, length(place - k.xyz)); }
  }
  let q = frame.matrix * vec4f(place + frame.blur.xyz, 1.0);
  return vec4f(vec2f(q.x, -q.y) / max(q.w, 0.01) * 0.5 + 0.5 - uv, still, far);
}
// The light here, drawn out along the way that it came.
fn drawn(uv: vec2f, at: vec2f) -> vec3f {
  let here = textureSampleLevel(light, smooth_, uv, 0.0).rgb;
  if (frame.blur.w < 0.5) { return here; }
  let s = stands(uv);
  let shape = vec2f(frame.size.x * frame.size.w, 1.0);
  let long = length(s.xy * shape);
  // never further than a twenty-fifth of the picture's height
  let way = s.xy * s.z * min(1.0, 0.04 / max(long, 0.000001));
  if (length(way * frame.size.xy) < 1.0) { return here; }
  // the looks begin at another place in each pixel, or one would see their number
  let start = fract(52.9829189 * fract(dot(floor(at), vec2f(0.06711056, 0.00583715)))) - 0.5;
  var sum = min(here, vec3f(8.0));
  var many = 1.0;
  for (var i = 0; i < 6; i++) {
    let q = uv + way * ((f32(i) + 0.5 + start) / 6.0 - 0.5);
    // what stays sharp doesn't smear over what is beside it
    let w = select(stands(q).z, 0.0, any(q < vec2f(0.0)) || any(q > vec2f(1.0)));
    sum += w * min(textureSampleLevel(light, smooth_, q, 0.0).rgb, vec3f(8.0));
    many += w;
  }
  return sum / many;
}

@fragment fn fs(p: Spot) -> @location(0) vec4f {
  // part: glow composite => let around = vec3f(0.0);
  let around = textureSampleLevel(glow, smooth_, p.uv, 0.0).rgb * frame.tone.y;
  // end: glow composite
  // a little darker towards the corners, so that the eye stays in the middle
  let off = p.uv - 0.5;
  let gain = frame.tone.x * (1.0 - 0.45 * dot(off, off));
  // the light may be worked out larger than the screen. Each look goes through the tone curve before they are averaged:
  // a lamp's edge would stay jagged otherwise, because it is so much brighter than what is beside it
  let pixel = fwidth(p.uv);
  let apart = pixel * select(0.0, 0.25, pixel.x * frame.size.x > 1.1);
  var c = vec3f(0.0);
  if (pixel.x * frame.size.x <= 1.1) {
    // All four samples coincide. Restore contrast later using the edge pass's neighbours.
    let light_here = drawn(p.uv, p.at.xy);
    c = 4.0 * toned(clamp((light_here + around) * gain, vec3f(0.0), vec3f(60000.0)), frame.up.w);
  } else if (frame.blur.w > 0.5) {
    c = 4.0 * toned(clamp((drawn(p.uv, p.at.xy) + around) * gain, vec3f(0.0), vec3f(60000.0)), frame.up.w);
  } else {
    for (var y = -1.0; y < 2.0; y += 2.0) {
      for (var x = -1.0; x < 2.0; x += 2.0) {
        c += toned(clamp((textureSampleLevel(light, smooth_, p.uv + apart * vec2f(x, y), 0.0).rgb + around) * gain, vec3f(0.0), vec3f(60000.0)), frame.up.w);
      }
    }
  }
  let s = on_screen(clamp(c * 0.25, vec3f(0.0), vec3f(1.0)));
  // half a step of the screen's 256, in a fixed pattern, or wide skies show bands
  let at = vec2u(p.at.xy);
  let grain = f32(((at.x * 7u + at.y * 11u + (at.x ^ at.y) * 5u) & 15u)) / 16.0 - 0.47;
  // For enlarged pictures the grain comes after sharpening instead.
  let enlarged = frame.size.y < round(1.0 / pixel.y);
  return vec4f(s + select(grain / 255.0, 0.0, enlarged), dot(s, vec3f(0.299, 0.587, 0.114)));
}
