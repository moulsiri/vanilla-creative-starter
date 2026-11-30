@vertex fn vertexMain(@location(0) center: vec2f, @builtin(vertex_index) corner:u32) -> @builtin(position) vec4f {
  let offsets=array(vec2f(0,.014),vec2f(-.012,-.009),vec2f(.012,-.009));
  return vec4f(center + offsets[corner], 0, 1);
}
@fragment fn fragmentMain() -> @location(0) vec4f { return vec4f(.55,.88,.75,1); }
