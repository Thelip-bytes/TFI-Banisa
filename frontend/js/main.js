import * as THREE from 'https://cdn.skypack.dev/three@0.132.2';
import * as CANNON from 'https://cdn.skypack.dev/cannon-es';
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
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputEncoding = THREE.sRGBEncoding;
document.body.insertBefore(renderer.domElement, document.body.firstChild);

// --- Audio Listener ---
const listener = new THREE.AudioListener();
camera.add(listener);

// --- ENVIRONMENT AND LIGHTING (HDRI METHOD) ---
const rgbeLoader = new RGBELoader();
rgbeLoader.load('./textures/kloofendal_48d_partly_cloudy_puresky_1k.hdr', (texture) => {
    texture.mapping = THREE.EquirectangularReflectionMapping;
    scene.background = texture;
    scene.environment = texture;
});
const fogColor = 0x87CEEB;
scene.fog = new THREE.FogExp2(fogColor, 0.015);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0);
directionalLight.position.set(20, 30, 10);
directionalLight.castShadow = true;
scene.add(directionalLight);

// --- Texture & Audio Loading ---
const textureLoader = new THREE.TextureLoader();
const audioLoader = new THREE.AudioLoader();
const floorTexture = textureLoader.load('./textures/floor/179_parquet geometric pattern texture-seamless.jpg');
const wallTexture = textureLoader.load('./textures/wall/92_slate wall surface texture-seamless.jpg');
const posterTexture = textureLoader.load('./textures/wallposters/ustrthere.png');

// --- Configure Texture Tiling ---
wallTexture.wrapS = THREE.RepeatWrapping; wallTexture.wrapT = THREE.RepeatWrapping; wallTexture.repeat.set(1, 1);
floorTexture.wrapS = THREE.RepeatWrapping; floorTexture.wrapT = THREE.RepeatWrapping; floorTexture.repeat.set(40, 40);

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
const START_POS = { x: (19 - maze[0].length / 2) * CELL_SIZE, y: PLAYER_RADIUS, z: (1 - maze.length / 2) * CELL_SIZE };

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
playerBody.position.set(START_POS.x, START_POS.y, START_POS.z);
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
 */
function createPosterOnWall(row, col, face, texture) {
    const wallX = (col - maze[0].length / 2) * CELL_SIZE;
    const wallZ = (row - maze.length / 2) * CELL_SIZE;
    const wallY = WALL_HEIGHT / 2;
    const offset = 0.001;

    const posterGeometry = new THREE.PlaneGeometry(CELL_SIZE, WALL_HEIGHT);
    const posterMaterial = new THREE.MeshStandardMaterial({ map: texture, transparent: true });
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


// --- GHOST AI UTILITY FUNCTIONS ---
function worldToGrid(worldPos) {
    const col = Math.round(worldPos.x / CELL_SIZE + (maze[0].length / 2) - 0.5);
    const row = Math.round(worldPos.z / CELL_SIZE + (maze.length / 2) - 0.5);
    return { row, col };
}

function gridToWorld(row, col) {
    const x = (col - maze[0].length / 2) * CELL_SIZE;
    const z = (row - maze.length / 2) * CELL_SIZE;
    return new CANNON.Vec3(x, PLAYER_RADIUS, z);
}

function isJunction(row, col) {
    if (row < 0 || row >= maze.length || col < 0 || col >= maze[0].length || maze[row][col] !== 0) {
        return false;
    }
    let openPaths = 0;
    if (maze[row - 1]?.[col] === 0) openPaths++;
    if (maze[row + 1]?.[col] === 0) openPaths++;
    if (maze[row]?.[col - 1] === 0) openPaths++;
    if (maze[row]?.[col + 1] === 0) openPaths++;
    return openPaths > 2;
}


// --- GHOST IMPLEMENTATION ---
const ghosts = [];

class Ghost {
    constructor(scene, world, texture, soundBuffer, homeCoords, speed, triggerDistance) {
        this.scene = scene;
        this.world = world;
        this.homeCoords = homeCoords;
        const homePosition = gridToWorld(homeCoords.row, homeCoords.col);
        this.speed = speed;
        this.triggerDistance = triggerDistance;
        this.state = 'IDLE';

        // Visuals
        const geometry = new THREE.PlaneGeometry(1.5, 1.5);
        const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, side: THREE.DoubleSide });
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.copy(homePosition).y += HEAD_HEIGHT / 2;
        this.scene.add(this.mesh);
        
        // Audio
        this.audio = new THREE.PositionalAudio(listener);
        this.audio.setBuffer(soundBuffer);
        this.audio.setLoop(true);
        this.audio.setRefDistance(10);
        this.audio.setVolume(0.7);
        this.mesh.add(this.audio);

        // Physics
        this.body = new CANNON.Body({
            mass: 1,
            shape: new CANNON.Sphere(PLAYER_RADIUS * 1.2),
            fixedRotation: true
        });
        this.body.position.copy(homePosition);
        this.body.parentGhost = this;
        this.world.addBody(this.body);
    }

    update(playerPosition) {
        if (this.state === 'FROZEN') {
            return;
        }

        this.mesh.quaternion.copy(camera.quaternion);
        this.mesh.position.copy(this.body.position).y += HEAD_HEIGHT / 2;

        const distanceToPlayer = this.body.position.distanceTo(playerPosition);
        const currentGridPos = worldToGrid(this.body.position);

        switch (this.state) {
            case 'IDLE':
                if (distanceToPlayer < this.triggerDistance) {
                    this.state = 'CHASING';
                    this.audio.play();
                }
                break;
            case 'CHASING':
                if (isJunction(currentGridPos.row, currentGridPos.col)) {
                    const baseFreezeThreshold = 0.2; 
                    const freezeThreshold = baseFreezeThreshold * this.speed;

                    const junctionWorldCenter = gridToWorld(currentGridPos.row, currentGridPos.col);
                    const distanceToJunctionCenter = this.body.position.distanceTo(junctionWorldCenter);

                    if (distanceToJunctionCenter < freezeThreshold) {
                        this.state = 'FROZEN';
                        if (this.audio.isPlaying) this.audio.stop();
                        this.body.type = CANNON.Body.STATIC;
                        this.body.velocity.set(0, 0, 0);
                        this.body.position.copy(junctionWorldCenter);
                        this.mesh.material.color.set(0x555555);
                        this.mesh.material.opacity = 0.7;
                        return;
                    }
                }

                const direction = playerPosition.vsub(this.body.position).unit();
                this.body.velocity.set(
                    direction.x * this.speed,
                    0,
                    direction.z * this.speed
                );
                break;
        }
    }

    reset() {
        if (this.state === 'FROZEN') return;
        this.state = 'IDLE';
        if (this.audio.isPlaying) this.audio.stop();
        const homePosition = gridToWorld(this.homeCoords.row, this.homeCoords.col);
        this.body.position.copy(homePosition);
        this.body.velocity.set(0, 0, 0);
        this.body.angularVelocity.set(0, 0, 0);
    }
}

// --- Load and create all ghosts using a data array ---
const ghostsData = [
    {
        texturePath: './ghosts/ghost1.png',
        soundPath: './ghosts/ghost1.mp3',
        coords: { row: 1, col: 29 },
        speed: 5,
        trigger: CELL_SIZE * 5
    },
    {
        texturePath: './ghosts/ghost2.png',
        soundPath: './ghosts/ghost2.mp3',
        coords: { row: 9, col: 15 },
        speed: 5,
        trigger: CELL_SIZE * 4
    }
];

ghostsData.forEach(data => {
    const texture = textureLoader.load(data.texturePath);
    audioLoader.load(data.soundPath, (soundBuffer) => {
        const ghost = new Ghost(
            scene,
            world,
            texture,
            soundBuffer,
            data.coords,
            data.speed,
            data.trigger
        );
        ghosts.push(ghost);
    });
});

// --- GAME RESET LOGIC ---
function resetGame() {
    playerBody.position.set(START_POS.x, START_POS.y, START_POS.z);
    playerBody.velocity.set(0, 0, 0);
    playerBody.angularVelocity.set(0, 0, 0);
    for (const ghost of ghosts) {
        ghost.reset();
    }
}

// --- Collision Detection ---
playerBody.addEventListener('collide', (event) => {
    if (event.body.parentGhost && event.body.parentGhost.state === 'CHASING') {
        resetGame();
    }
});

// --- APPLY THE SPECIAL TEXTURE(S) ---
createPosterOnWall(2, 19, 'negativeZ', posterTexture);

// --- Controls ---
const keyState = {};
let isPointerLocked = false;
instructions.addEventListener('click', () => {
    if (listener.context.state === 'suspended') {
        listener.context.resume();
    }
    renderer.domElement.requestPointerLock();
});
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

    for (const ghost of ghosts) {
        ghost.update(playerBody.position);
    }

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

    playerVisualModel.position.copy(playerBody.position);
    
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