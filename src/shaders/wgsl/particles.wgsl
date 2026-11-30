struct Particle { position: vec2f, velocity: vec2f }
struct Step { dt: f32 }
@group(0) @binding(0) var<storage, read_write> particles: array<Particle>;
@group(0) @binding(1) var<uniform> step: Step;
@compute @workgroup_size(64)
fn advance(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= arrayLength(&particles)) { return; }
  let p = particles[id.x];
  // Wrap in clip space. Each invocation writes only its own particle.
  particles[id.x].position = fract((p.position + p.velocity * step.dt + 1.0) * 0.5) * 2.0 - 1.0;
}
