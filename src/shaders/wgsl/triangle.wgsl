struct Varyings {
  @builtin(position) position: vec4f,
  @location(0) color: vec3f,
}
@vertex fn vertexMain(@builtin(vertex_index) i: u32) -> Varyings {
  let corners = array(vec2f(0, .72), vec2f(-.65, -.55), vec2f(.65, -.55));
  let colors = array(vec3f(.49,.88,.73), vec3f(.19,.35,.50), vec3f(.92,.76,.48));
  return Varyings(vec4f(corners[i], 0, 1), colors[i]);
}
@fragment fn fragmentMain(in: Varyings) -> @location(0) vec4f {
  return vec4f(in.color, 1);
}
