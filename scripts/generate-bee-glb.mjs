import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import {
  BoxGeometry,
  CapsuleGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
} from 'three'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'

const outputPath = resolve('public/assets/bee/player-bee-v2.glb')

class NodeFileReader {
  result = null
  onloadend = null

  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((buffer) => {
      this.result = buffer
      this.onloadend?.()
    })
  }
}

globalThis.FileReader = globalThis.FileReader ?? NodeFileReader

const materials = {
  abdomenGold: new MeshStandardMaterial({ color: '#d9961f', roughness: 0.58, metalness: 0.02 }),
  thoraxFuzz: new MeshStandardMaterial({ color: '#c67f15', roughness: 0.9, metalness: 0.01 }),
  darkShell: new MeshStandardMaterial({ color: '#17110c', roughness: 0.66, metalness: 0.04 }),
  blackGloss: new MeshStandardMaterial({ color: '#070604', roughness: 0.18, metalness: 0.12 }),
  wing: new MeshStandardMaterial({
    color: '#e8fbff',
    transparent: true,
    opacity: 0.44,
    roughness: 0.18,
    metalness: 0.02,
    side: DoubleSide,
  }),
  wingVein: new MeshStandardMaterial({
    color: '#9bb5ae',
    transparent: true,
    opacity: 0.34,
    roughness: 0.44,
    metalness: 0.02,
  }),
  pollen: new MeshStandardMaterial({ color: '#ffd35c', emissive: '#d28a10', emissiveIntensity: 0.32, roughness: 0.5 }),
}

function mesh(name, geometry, material, { position = [0, 0, 0], rotation = [0, 0, 0], scale = [1, 1, 1] } = {}) {
  const item = new Mesh(geometry, material)
  item.name = name
  item.position.set(...position)
  item.rotation.set(...rotation)
  item.scale.set(...scale)
  item.castShadow = true
  item.receiveShadow = false
  return item
}

function leg(name, x, y, z, roll, length = 0.5, radius = 0.014) {
  return mesh(name, new CylinderGeometry(radius, radius * 1.35, length, 7), materials.darkShell, {
    position: [x, y, z],
    rotation: [0.26, 0, roll],
  })
}

function antenna(name, x, roll) {
  const group = new Group()
  group.name = name
  group.position.set(x, 0.22, 1.33)
  group.rotation.set(0.72, 0, roll)
  group.add(mesh(`${name}_Shaft`, new CylinderGeometry(0.012, 0.018, 0.48, 7), materials.darkShell))
  group.add(
    mesh(`${name}_Tip`, new SphereGeometry(0.044, 8, 6), materials.darkShell, {
      position: [0, 0.25, 0],
      scale: [1, 0.72, 1],
    }),
  )
  return group
}

function wing(name, side) {
  const group = new Group()
  group.name = name
  group.position.set(side * 0.44, 0.46, -0.04)
  group.rotation.set(0.18, side * -0.18, side * 0.52)

  group.add(
    mesh(`${name}_ForeWing`, new SphereGeometry(1, 20, 10), materials.wing, {
      position: [side * 0.08, 0, -0.05],
      scale: [0.82, 0.024, 0.36],
    }),
  )
  group.add(
    mesh(`${name}_HindWing`, new SphereGeometry(1, 16, 8), materials.wing, {
      position: [side * 0.08, -0.006, -0.2],
      scale: [0.46, 0.016, 0.22],
    }),
  )
  group.add(
    mesh(`${name}_LeadingVein`, new CylinderGeometry(0.008, 0.008, 0.74, 5), materials.wingVein, {
      position: [side * 0.04, 0.004, -0.02],
      rotation: [Math.PI / 2, 0.34 * side, 0.08 * side],
    }),
  )
  group.add(
    mesh(`${name}_SoftCrossVein`, new CylinderGeometry(0.005, 0.005, 0.28, 5), materials.wingVein, {
      position: [side * 0.14, 0.006, -0.08],
      rotation: [Math.PI / 2, -0.35 * side, 0.35 * side],
    }),
  )

  return group
}

function pollenBasket(name, side) {
  const group = new Group()
  group.name = name
  group.position.set(side * 0.58, -0.18, -0.58)
  group.add(
    mesh(`${name}_Cluster`, new SphereGeometry(0.12, 12, 8), materials.pollen, {
      scale: [0.54, 0.5, 0.62],
    }),
  )
  group.add(
    mesh(`${name}_PebbleA`, new SphereGeometry(0.045, 8, 6), materials.pollen, {
      position: [side * 0.032, 0.04, 0.014],
      scale: [0.78, 0.58, 0.72],
    }),
  )
  group.add(
    mesh(`${name}_PebbleB`, new SphereGeometry(0.035, 8, 6), materials.pollen, {
      position: [side * -0.024, -0.025, -0.02],
      scale: [0.62, 0.78, 0.62],
    }),
  )
  return group
}

function buildBee() {
  const root = new Group()
  root.name = 'Bee_Player_Root'
  const abdomen = new Group()
  abdomen.name = 'Bee_RearReadableAbdomen'

  abdomen.add(
    mesh('Bee_Abdomen', new CapsuleGeometry(0.4, 0.82, 10, 24), materials.abdomenGold, {
      position: [0, -0.005, -0.34],
      rotation: [Math.PI / 2, 0, 0],
      scale: [1.12, 0.96, 1.38],
    }),
  )

  root.add(
    mesh('Bee_Thorax', new SphereGeometry(0.62, 24, 16), materials.thoraxFuzz, {
      position: [0, 0.07, 0.42],
      scale: [0.68, 0.56, 0.58],
    }),
  )

  root.add(
    mesh('Bee_Head', new SphereGeometry(0.42, 24, 16), materials.darkShell, {
      position: [0, 0.08, 0.92],
      scale: [0.66, 0.58, 0.62],
    }),
  )

  ;[-0.88, -0.62, -0.36, -0.1].forEach((z, index) => {
    abdomen.add(
      mesh(`Bee_RearAbdomenStripe_${index + 1}`, new TorusGeometry(0.42 - index * 0.018, 0.046, 7, 28), materials.darkShell, {
        position: [0, 0.002, z],
        scale: [1, 0.84, 1],
      }),
    )
  })

  ;[
    { y: 0.2, width: 0.5 },
    { y: 0.04, width: 0.62 },
    { y: -0.12, width: 0.42 },
  ].forEach(({ y, width }, index) => {
    abdomen.add(
      mesh(`Bee_RearDorsalBand_${index + 1}`, new BoxGeometry(width, 0.034, 0.02), materials.darkShell, {
        position: [0, y, -1.2],
        scale: [1, 1, 1],
      }),
    )
  })

  abdomen.add(
    mesh('Bee_AbdomenRearCap', new SphereGeometry(0.062, 10, 6), materials.darkShell, {
      position: [0, -0.24, -1.24],
      scale: [1, 0.72, 0.48],
    }),
  )
  root.add(abdomen)

  root.add(
    mesh('Bee_LeftEye', new SphereGeometry(0.16, 16, 12), materials.blackGloss, {
      position: [-0.17, 0.15, 1.16],
      scale: [0.62, 0.78, 0.3],
    }),
  )
  root.add(
    mesh('Bee_RightEye', new SphereGeometry(0.16, 16, 12), materials.blackGloss, {
      position: [0.17, 0.15, 1.16],
      scale: [0.62, 0.78, 0.3],
    }),
  )

  root.add(antenna('Bee_LeftAntenna', -0.2, -0.46))
  root.add(antenna('Bee_RightAntenna', 0.2, 0.46))

  root.add(leg('Bee_LeftFrontLeg', -0.3, -0.23, 0.48, 0.96, 0.46, 0.012))
  root.add(leg('Bee_RightFrontLeg', 0.3, -0.23, 0.48, -0.96, 0.46, 0.012))
  root.add(leg('Bee_LeftMidLeg', -0.44, -0.24, 0.06, 1.04, 0.48, 0.013))
  root.add(leg('Bee_RightMidLeg', 0.44, -0.24, 0.06, -1.04, 0.48, 0.013))
  root.add(leg('Bee_LeftRearLeg', -0.54, -0.22, -0.5, 0.72, 0.4, 0.013))
  root.add(leg('Bee_RightRearLeg', 0.54, -0.22, -0.5, -0.72, 0.4, 0.013))

  root.add(pollenBasket('Bee_LeftPollenBasket', -1))
  root.add(pollenBasket('Bee_RightPollenBasket', 1))
  root.add(wing('Bee_LeftWing', -1))
  root.add(wing('Bee_RightWing', 1))

  return root
}

const bee = buildBee()
const exporter = new GLTFExporter()
const result = await exporter.parseAsync(bee, {
  binary: true,
  trs: true,
  onlyVisible: true,
  truncateDrawRange: true,
})

const buffer = Buffer.from(result)
await mkdir(dirname(outputPath), { recursive: true })
await writeFile(outputPath, buffer)

console.log(`Wrote ${outputPath} (${buffer.length} bytes)`)
