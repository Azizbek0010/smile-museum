import * as THREE from 'three';

export function petalGeometry() {
  const positions = [], indices = [];
  const rows = 8, columns = 6;
  for (let row = 0; row <= rows; row++) {
    const t = row / rows;
    // A narrow base opens into two soft lobes around the curled upper lip.
    const breadth = .045 + .42 * Math.pow(Math.sin(Math.PI * t), .60) * (.65 + .65 * t);
    for (let column = 0; column <= columns; column++) {
      const u = 2 * column / columns - 1;
      const x = u * breadth + .06 * t * t;
      const y = t - .48 + .07 * (1 - u * u) * Math.sin(Math.PI * t)
        - .06 * Math.pow(t, 4) * (1 - u * u);
      const z = .18 * u * u * Math.sin(Math.PI * t) - .13 * t * t + .055 * u * t;
      positions.push(x, y, z);
      if (row < rows && column < columns) {
        const a = row * (columns + 1) + column, b = a + columns + 1;
        indices.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function createPetals(room, width, back, front, onLanding) {
  const depth = front - back;
  const count = Math.min(350, Math.max(60, Math.round(width * depth * 1.42)));
  const height = 4.94;
  const geometry = petalGeometry();
  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: .82, metalness: 0, side: THREE.DoubleSide
  });
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.name = 'Falling rose petals';
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  room.add(mesh);
  const transform = new THREE.Object3D();
  const palette = [0xbf2942, 0xf45160, 0xaa203c, 0xfff9ee, 0xffeeee, 0xfffcf9];
  const tau = 2 * Math.PI;
  const seeds = Array.from({length: count}, (_, i) => {
    mesh.setColorAt(i, new THREE.Color(palette[i % palette.length]));
    return {
      x: (Math.random() - .5) * (width - 1.3),
      z: back + .7 + Math.random() * (depth - 1.4),
      start: height * (i + Math.random()) / count,
      phase: Math.random() * tau,
      speed: .29 + Math.random() * .34,
      frequency: .77 + Math.random() * .85,
      size: .058 + Math.random() * .060
    };
  });

  let time = 0;
  function update(dt) {
    time += dt;
    for (let i = 0; i < count; i++) {
      const p = seeds[i];
      const phase = p.phase + time * p.frequency;
      const y = height - (p.start + time * p.speed) % height;
      transform.position.set(p.x + .32 * Math.sin(phase) + .13 * Math.sin(phase * .43),
        y + .035, p.z + .33 * Math.cos(phase * .81));
      if(onLanding && y>height-dt*p.speed){
        onLanding(transform.position.x,transform.position.z,palette[i%palette.length],p.size);
      }
      transform.rotation.set(.48 + Math.sin(phase * 1.81) * .91,
        p.phase + time * p.frequency * .85, .4 * Math.cos(phase * 1.32));
      // Gently shrink the last few centimetres so recycling at the ceiling is seamless.
      transform.scale.setScalar(p.size * Math.min(1, y * 7, (height - y) * 7));
      transform.updateMatrix();
      mesh.setMatrixAt(i, transform.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }
  update(0);
  return {
    update,
    dispose() {
      mesh.removeFromParent();
      mesh.dispose();
      geometry.dispose();
      material.dispose();
    }
  };
}
