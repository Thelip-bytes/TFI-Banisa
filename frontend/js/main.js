import * as THREE from 'https://cdn.skypack.dev/three@0.132.2';
import * as CANNON from 'https://cdn.skypack.dev/cannon-es';
// --- NEW --- Import the correct loader for .hdr files
import { RGBELoader } from 'https://cdn.skypack.dev/three@0.132.2/examples/jsm/loaders/RGBELoader.js';

// --- HTML Elements ---
const instructions = document.getElementById('instructions');
const renderer = new THREE.WebGLRenderer({ antialias: true });
const minimapCanvas = document.getElementById('minimap');
const minimapCtx = minimapCanvas.getContext('2d');

// --- Scene Setup ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
// --- NEW --- These settings are important for making the HDR lighting look correct
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputEncoding = THREE.sRGBEncoding;
document.body.insertBefore(renderer.domElement, document.body.firstChild);


// --- ENVIRONMENT AND LIGHTING (HDRI METHOD) ---

// 1. Use the RGBELoader for the .hdr file
const rgbeLoader = new RGBELoader();
rgbeLoader.load('./textures/kloofendal_48d_partly_cloudy_puresky_1k.hdr', (texture) => {
    // This mapping is crucial for panoramic images
    texture.mapping = THREE.EquirectangularReflectionMapping;
    
    // Set the texture as both the background and the environment lighting
    scene.background = texture;
    scene.environment = texture; 
});

// 2. Fog
// We'll use a light blue that matches the sky in the HDRI
const fogColor = 0x87CEEB; 
scene.fog = new THREE.FogExp2(fogColor, 0.015);

// 3. Main Directional Light (acts as the sun)
// With the HDRI providing ambient light, we can simplify our other lights.
const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0); // Intensity of 1 is good
directionalLight.position.set(20, 30, 10);
directionalLight.castShadow = true;
scene.add(directionalLight);


// --- Texture Loading (Other textures) ---
const textureLoader = new THREE.TextureLoader();
const floorTexture = textureLoader.load('./textures/floor/179_parquet geometric pattern texture-seamless.jpg');
const wallTexture = textureLoader.load('./textures/wall/92_slate wall surface texture-seamless.jpg');
const posterTexture = textureLoader.load('./textures/wallposters/ustrthere.png');

// --- Configure Texture Tiling ---
wallTexture.wrapS = THREE.RepeatWrapping;
wallTexture.wrapT = THREE.RepeatWrapping;
wallTexture.repeat.set(1, 1);

floorTexture.wrapS = THREE.RepeatWrapping;
floorTexture.wrapT = THREE.RepeatWrapping;
floorTexture.repeat.set(40, 40);

// --- Physics World Setup ---
const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -9.82, 0) });
world.broadphase = new CANNON.NaiveBroadphase();
world.solver.iterations = 10;

// --- Maze Data & Game Constants ---
const maze = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1],
    [1,0,1,0,1,0,1,1,1,1,1,0,1,1,1,0,1,0,1,1,1,1,1,0,1,0,1,0,1,1,1,0,1,1,1,1,1,0,1,0,1],
    [1,0,1,0,0,0,1,0,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,1,0,0,0,1,0,1,0,0,0,0,0,1,0,1],
    [1,0,1,0,1,1,1,1,1,0,1,1,1,0,1,1,1,1,1,0,1,0,1,1,1,0,1,1,1,0,1,0,1,0,1,1,1,0,1,0,1],
    [1,0,1,0,1,0,0,0,1,0,1,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,1,0,1,0,1,0,0,0,1,0,1],
    [1,1,1,0,1,0,1,0,1,1,1,0,1,1,1,0,1,1,1,1,1,1,1,1,1,1,1,0,1,1,1,1,1,0,1,0,1,1,1,1,1],
    [1,0,0,0,1,0,1,0,0,0,0,0,0,0,1,0,1,0,0,0,1,0,1,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,1],
    [1,0,1,0,1,0,1,0,1,1,1,1,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,1,1,1,1,1,1,1,1,0,1],
    [1,0,1,0,0,0,1,0,0,0,0,0,1,0,1,0,1,0,1,0,1,0,0,0,1,0,0,0,1,0,1,0,0,0,1,0,0,0,0,0,1],
    [1,0,1,1,1,1,1,1,1,1,1,1,1,0,1,1,1,0,1,0,1,1,1,1,1,1,1,1,1,1,1,0,1,0,1,0,1,1,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,1,0,0,0,1,0,1,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,0,1,1,1,0,1,1,1,1,1,0,1,0,1,0,1,1,1,1,1,1,1,1,1,1,1,0,1,1,1],
    [1,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,1],
    [1,0,1,1,1,0,1,1,1,1,1,0,1,0,1,1,1,0,1,0,1,1,1,1,1,1,1,1,1,0,1,0,1,1,1,0,1,1,1,0,1],
    [1,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,1],
    [1,1,1,0,1,0,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1],
    [1,0,0,0,1,0,1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1],
    [1,0,1,1,1,0,1,0,1,1,1,0,1,0,1,1,1,1,1,1,1,0,1,1,1,0,1,0,1,0,1,0,1,1,1,0,1,0,1,1,1],
    [1,0,1,0,0,0,1,0,1,0,0,0,1,0,1,0,0,0,0,0,1,0,1,0,0,0,1,0,1,0,1,0,1,0,0,0,1,0,0,0,1],
    [1,1,1,0,1,1,1,0,1,0,1,1,1,0,1,1,1,1,1,0,1,0,1,0,1,0,1,0,1,1,1,0,1,1,1,0,1,1,1,0,1],
    [1,0,0,0,1,0,0,0,1,0,1,0,0,0,0,0,1,0,0,0,1,0,0,0,1,0,1,0,1,0,0,0,0,0,0,0,1,0,0,0,1],
    [1,0,1,0,1,1,1,1,1,0,1,0,1,1,1,0,1,0,1,0,1,1,1,1,1,1,1,0,1,0,1,0,1,1,1,1,1,0,1,1,1],
    [1,0,1,0,1,0,0,0,0,0,1,0,0,0,1,0,1,0,1,0,1,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,1,0,0,0,1],
    [1,0,1,1,1,0,1,1,1,1,1,1,1,0,1,0,1,1,1,0,1,0,1,0,1,0,1,1,1,1,1,1,1,0,1,0,1,1,1,0,1],
    [1,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,1,0,1,0,1,0,1,0,0,0,1,0,0,0,1,0,1,0,0,0,1,0,1],
    [1,0,1,0,1,0,1,0,1,1,1,0,1,1,1,1,1,0,1,0,1,0,1,0,1,1,1,0,1,0,1,0,1,0,1,0,1,0,1,0,1],
    [1,0,1,0,1,0,1,0,1,0,0,0,1,0,0,0,1,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,1,0,0,0,1],
    [1,0,1,0,1,0,1,0,1,0,1,1,1,0,1,1,1,0,1,1,1,1,1,1,1,0,1,1,1,1,1,0,1,1,1,1,1,1,1,1,1],
    [1,0,1,0,1,0,1,0,1,0,1,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,1,0,1],
    [1,0,1,0,1,1,1,0,1,0,1,1,1,0,1,0,1,1,1,0,1,1,1,1,1,1,1,0,1,0,1,1,1,1,1,1,1,0,1,0,1],
    [1,0,1,0,1,0,0,0,1,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,1,0,1,0,0,0,1],
    [1,0,1,0,1,0,1,1,1,1,1,1,1,1,1,1,1,0,1,1,1,1,1,0,1,0,1,0,1,1,1,1,1,0,1,0,1,0,1,1,1],
    [1,0,1,0,1,0,0,0,1,0,0,0,0,0,1,0,1,0,0,0,0,0,1,0,1,0,1,0,1,0,0,0,0,0,1,0,1,0,0,0,1],
    [1,0,1,0,1,1,1,0,1,0,1,1,1,0,1,0,1,1,1,1,1,0,1,1,1,0,1,1,1,0,1,1,1,1,1,0,1,0,1,0,1],
    [1,0,1,0,0,0,1,0,0,0,1,0,1,0,0,0,1,0,0,0,1,0,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,1],
    [1,1,1,1,1,0,1,1,1,1,1,0,1,1,1,1,1,0,1,0,1,1,1,1,1,0,1,0,1,1,1,1,1,0,1,0,1,1,1,1,1],
    [1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,1,0,0,0,0,0,1,0,1,0,1,0,0,0,0,0,1,0,0,0,0,0,1],
    [1,0,1,1,1,1,1,0,1,1,1,0,1,0,1,0,1,0,1,1,1,1,1,0,1,1,1,0,1,0,1,1,1,0,1,1,1,1,1,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,2,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];
const PLAYER_RADIUS = 0.3;
const CELL_SIZE = 2.0;
const WALL_HEIGHT = 2.0;
const HEAD_HEIGHT = 1.0;

// --- Player Visual Model ---
const playerVisualModel = new THREE.Group();
const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0x888888, metalness: 0.5, roughness: 0.5 });
const bodyGeometry = new THREE.CylinderGeometry(PLAYER_RADIUS, PLAYER_RADIUS, 1.5, 16);
const playerBodyMesh = new THREE.Mesh(bodyGeometry, bodyMaterial);
playerBodyMesh.position.y = 0.75;
playerBodyMesh.castShadow = true;
playerVisualModel.add(playerBodyMesh);
scene.add(playerVisualModel);

// --- Player Physics Body ---
const playerBody = new CANNON.Body({
    mass: 5,
    shape: new CANNON.Sphere(PLAYER_RADIUS),
    angularDamping: 1.0
});
const startX = (19 - maze[0].length / 2) * CELL_SIZE;
const startZ = (1 - maze.length / 2) * CELL_SIZE;
playerBody.position.set(startX, PLAYER_RADIUS, startZ);
world.addBody(playerBody);

// --- Camera Rig/Pivot ---
const cameraPivot = new THREE.Object3D();
scene.add(cameraPivot);

// --- Maze, Floor, and Physics ---
const wallMaterial = new THREE.MeshStandardMaterial({ map: wallTexture });
const wallShape = new CANNON.Box(new CANNON.Vec3(CELL_SIZE / 2, WALL_HEIGHT / 2, CELL_SIZE / 2));
for (let row = 0; row < maze.length; row++) {
    for (let col = 0; col < maze[row].length; col++) {
        if (maze[row][col] === 1) {
            const x = (col - maze[row].length / 2) * CELL_SIZE;
            const z = (row - maze.length / 2) * CELL_SIZE;
            const wallBody = new CANNON.Body({ mass: 0, shape: wallShape });
            wallBody.position.set(x, WALL_HEIGHT / 2, z);
            world.addBody(wallBody);
            
            const wallMesh = new THREE.Mesh(new THREE.BoxGeometry(CELL_SIZE, WALL_HEIGHT, CELL_SIZE), wallMaterial.clone());
            wallMesh.position.copy(wallBody.position);
            wallMesh.castShadow = true;
            wallMesh.receiveShadow = true;
            scene.add(wallMesh);
        }
    }
}
const floorBody = new CANNON.Body({ mass: 0, shape: new CANNON.Plane() });
floorBody.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
world.addBody(floorBody);

const floorSize = maze.length * CELL_SIZE;
const floorGeometry = new THREE.PlaneGeometry(floorSize, floorSize);
const floorMaterial = new THREE.MeshStandardMaterial({ map: floorTexture });
const floorMesh = new THREE.Mesh(floorGeometry, floorMaterial);
floorMesh.rotation.x = -Math.PI / 2;
floorMesh.receiveShadow = true;
scene.add(floorMesh);

/**
 * Creates a poster (a thin plane) and places it slightly in front of a wall face.
 * @param {number} row - The row in the maze grid where the wall is.
 * @param {number} col - The column in the maze grid where the wall is.
 * @param {'positiveX' | 'negativeX' | 'positiveZ' | 'negativeZ'} face - The face of the wall to place the poster on.
 * @param {THREE.Texture} texture - The texture for the poster.
 */
function createPosterOnWall(row, col, face, texture) {
    const wallX = (col - maze[0].length / 2) * CELL_SIZE;
    const wallZ = (row - maze.length / 2) * CELL_SIZE;
    const wallY = WALL_HEIGHT / 2;
    const offset = 0.001;

    const posterGeometry = new THREE.PlaneGeometry(CELL_SIZE, WALL_HEIGHT);
    const posterMaterial = new THREE.MeshStandardMaterial({
        map: texture,
        transparent: true
    });
    const posterMesh = new THREE.Mesh(posterGeometry, posterMaterial);

    posterMesh.position.set(wallX, wallY, wallZ);

    switch (face) {
        case 'positiveX':
            posterMesh.position.x += CELL_SIZE / 2 + offset;
            posterMesh.rotation.y = Math.PI / 2;
            break;
        case 'negativeX':
            posterMesh.position.x -= CELL_SIZE / 2 + offset;
            posterMesh.rotation.y = -Math.PI / 2;
            break;
        case 'positiveZ':
            posterMesh.position.z += CELL_SIZE / 2 + offset;
            break;
        case 'negativeZ':
            posterMesh.position.z -= CELL_SIZE / 2 + offset;
            posterMesh.rotation.y = Math.PI;
            break;
    }

    scene.add(posterMesh);
}

// --- APPLY THE SPECIAL TEXTURE(S) ---
createPosterOnWall(2, 19, 'negativeZ', posterTexture);

// --- Controls ---
const keyState = {};
let isPointerLocked = false;
instructions.addEventListener('click', () => renderer.domElement.requestPointerLock());
document.addEventListener('pointerlockchange', () => {
    isPointerLocked = document.pointerLockElement === renderer.domElement;
    instructions.style.display = isPointerLocked ? 'none' : 'flex';
});
document.addEventListener('keydown', (e) => keyState[e.code] = true);
document.addEventListener('keyup', (e) => keyState[e.code] = false);
document.addEventListener('mousemove', (e) => {
    if (isPointerLocked) {
        cameraPivot.rotation.y -= e.movementX * 0.002;
    }
});

// --- Minimap ---
const MINIMAP_CELL_SIZE = 4;
minimapCanvas.width = maze[0].length * MINIMAP_CELL_SIZE;
minimapCanvas.height = maze.length * MINIMAP_CELL_SIZE;
function drawMinimap() {
    minimapCtx.clearRect(0, 0, minimapCanvas.width, minimapCanvas.height);
    minimapCtx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    for (let row = 0; row < maze.length; row++) {
        for (let col = 0; col < maze[row].length; col++) {
            if (maze[row][col] === 1) {
                minimapCtx.fillRect(col * MINIMAP_CELL_SIZE, row * MINIMAP_CELL_SIZE, MINIMAP_CELL_SIZE, MINIMAP_CELL_SIZE);
            }
        }
    }
    const playerGridX = playerBody.position.x / CELL_SIZE + maze[0].length / 2;
    const playerGridZ = playerBody.position.z / CELL_SIZE + maze.length / 2;
    minimapCtx.fillStyle = 'red';
    minimapCtx.beginPath();
    minimapCtx.arc(playerGridX * MINIMAP_CELL_SIZE, playerGridZ * MINIMAP_CELL_SIZE, MINIMAP_CELL_SIZE / 2, 0, 2 * Math.PI);
    minimapCtx.fill();
}

// --- Main Loop ---
const clock = new THREE.Clock();
function animate() {
    requestAnimationFrame(animate);
    const delta = clock.getDelta();
    world.step(1 / 60, delta, 3);

    // --- Player Force Logic ---
    if (isPointerLocked) {
        const moveForce = 1000;
        const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(cameraPivot.quaternion);
        const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cameraPivot.quaternion);
        
        const force = new CANNON.Vec3(0, 0, 0);
        if (keyState['KeyW']) force.vadd(new CANNON.Vec3(forward.x, 0, forward.z).scale(moveForce), force);
        if (keyState['KeyS']) force.vsub(new CANNON.Vec3(forward.x, 0, forward.z).scale(moveForce), force);
        if (keyState['KeyD']) force.vadd(new CANNON.Vec3(right.x, 0, right.z).scale(moveForce), force);
        if (keyState['KeyA']) force.vsub(new CANNON.Vec3(right.x, 0, right.z).scale(moveForce), force);
        
        playerBody.velocity.x *= 0.90;
        playerBody.velocity.z *= 0.90;
        
        playerBody.applyForce(force);
    }

    // Sync the VISIBLE body model with the physics body's position
    playerVisualModel.position.copy(playerBody.position);
    
    // Update camera to a first-person, head-level view
    cameraPivot.position.set(
        playerBody.position.x,
        playerBody.position.y + HEAD_HEIGHT,
        playerBody.position.z
    );
    camera.position.copy(cameraPivot.position);
    camera.quaternion.copy(cameraPivot.quaternion);
    
    drawMinimap();
    renderer.render(scene, camera);
}

animate();

// Window Resize Handling
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});