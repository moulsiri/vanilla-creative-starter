uniform float uTime;
varying vec2 vUv;
void main() {
  float stripe = 0.5 + 0.5 * sin(vUv.y * 35.0 + uTime);
  gl_FragColor = vec4(mix(vec3(0.13,0.26,0.36),vec3(0.61,0.83,0.66),stripe),1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
