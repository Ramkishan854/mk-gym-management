
"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { createClient } from "@/lib/supabase-browser";

type Driver = {
  id: string;
  car: THREE.Group;
  angle: number;
  lane: number;
  speed: number;
  ai: boolean;
};

export default function RacePage() {
  const mountRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<any>(null);
  const channelRef = useRef<any>(null);
  const remoteRef = useRef<Map<string, { angle: number; speed: number }>>(
    new Map()
  );

  const keys = useRef({
    up: false,
    down: false,
    left: false,
    right: false,
  });

  const [mode, setMode] = useState<"solo" | "multi">("solo");
  const [started, setStarted] = useState(false);
  const [speed, setSpeed] = useState(0);
  const [lap, setLap] = useState(0);
  const [players, setPlayers] = useState(1);
  const [status, setStatus] = useState("Choose your race mode");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!mountRef.current) return;

    const mount = mountRef.current;
    const scene = new THREE.Scene();

    scene.background = new THREE.Color("#9ab5c3");
    scene.fog = new THREE.Fog("#9ab5c3", 180, 650);

    const camera = new THREE.PerspectiveCamera(
      62,
      mount.clientWidth / mount.clientHeight,
      0.1,
      1200
    );

    camera.position.set(0, 9, 20);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    mount.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xdceeff, 0x52634e, 2.1);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff0d8, 3.5);
    sun.position.set(-90, 150, 80);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -150;
    sun.shadow.camera.right = 150;
    sun.shadow.camera.top = 150;
    sun.shadow.camera.bottom = -150;
    scene.add(sun);

    const fill = new THREE.DirectionalLight(0xaacbff, 1.1);
    fill.position.set(100, 50, -100);
    scene.add(fill);

    const trackX = 78;
    const trackZ = 49;
    const trackScale = 0.64;

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(1200, 1200),
      new THREE.MeshStandardMaterial({
        color: "#496b54",
        roughness: 1,
      })
    );

    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.3;
    ground.receiveShadow = true;
    scene.add(ground);

    // Race track
    const road = new THREE.Mesh(
      new THREE.RingGeometry(67, 89, 180),
      new THREE.MeshStandardMaterial({
        color: "#292e34",
        roughness: 0.86,
        metalness: 0.02,
      })
    );

    road.rotation.x = -Math.PI / 2;
    road.scale.set(1, trackScale, 1);
    road.position.y = 0.03;
    road.receiveShadow = true;
    scene.add(road);

    // Track center grass
    const innerGrass = new THREE.Mesh(
      new THREE.CircleGeometry(67, 180),
      new THREE.MeshStandardMaterial({
        color: "#416b4d",
        roughness: 1,
      })
    );

    innerGrass.rotation.x = -Math.PI / 2;
    innerGrass.scale.set(1, trackScale, 1);
    innerGrass.position.y = 0.01;
    scene.add(innerGrass);

    // Outer grass island
    const outerGrass = new THREE.Mesh(
      new THREE.CircleGeometry(600, 180),
      new THREE.MeshStandardMaterial({
        color: "#557b5c",
        roughness: 1,
      })
    );

    outerGrass.rotation.x = -Math.PI / 2;
    outerGrass.position.y = -0.34;
    scene.add(outerGrass);

    // Road edge markings
    function makeTrackLine(radius: number, color: number) {
      const points: THREE.Vector3[] = [];

      for (let i = 0; i <= 300; i++) {
        const a = (i / 300) * Math.PI * 2;
        points.push(
          new THREE.Vector3(
            Math.cos(a) * radius,
            0.12,
            Math.sin(a) * radius * trackScale
          )
        );
      }

      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(
        geometry,
        new THREE.LineBasicMaterial({ color })
      );

      scene.add(line);
    }

    makeTrackLine(67.5, 0xffffff);
    makeTrackLine(88.5, 0xffffff);
    makeTrackLine(78, 0xc6a66b);

    // Kerbs
    for (let i = 0; i < 180; i++) {
      const a = (i / 180) * Math.PI * 2;

      if (i % 2 !== 0) continue;

      const curb = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.13, 1.1),
        new THREE.MeshStandardMaterial({
          color: "#e5e5e5",
          roughness: 0.8,
        })
      );

      curb.position.set(
        Math.cos(a) * 88,
        0.12,
        Math.sin(a) * 88 * trackScale
      );

      curb.rotation.y = -a;
      scene.add(curb);
    }

    // Trackside trees
    const treeMaterial = new THREE.MeshStandardMaterial({
      color: "#244c32",
      roughness: 1,
    });

    const trunkMaterial = new THREE.MeshStandardMaterial({
      color: "#59402b",
    });

    for (let i = 0; i < 85; i++) {
      const a = (i / 85) * Math.PI * 2;
      const radius = 110 + (i % 3) * 9;

      const x = Math.cos(a) * radius;
      const z = Math.sin(a) * radius * trackScale;

      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.6, 0.9, 5, 8),
        trunkMaterial
      );

      trunk.position.set(x, 2.5, z);
      trunk.castShadow = true;
      scene.add(trunk);

      const crown = new THREE.Mesh(
        new THREE.SphereGeometry(4.5 + (i % 3), 10, 8),
        treeMaterial
      );

      crown.position.set(x, 7, z);
      crown.castShadow = true;
      scene.add(crown);
    }

    // Start / finish line
    const finish = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.04, 22),
      new THREE.MeshStandardMaterial({
        color: "#f5f5f5",
        roughness: 0.8,
      })
    );

    finish.position.set(trackX, 0.16, 0);
    scene.add(finish);

    // Grandstands
    const standMaterial = new THREE.MeshStandardMaterial({
      color: "#24384b",
      roughness: 0.85,
    });

    const seatMaterial = new THREE.MeshStandardMaterial({
      color: "#c6a66b",
    });

    const stand = new THREE.Group();

    for (let i = 0; i < 6; i++) {
      const row = new THREE.Mesh(
        new THREE.BoxGeometry(36, 1.2, 2.4),
        i % 2 === 0 ? standMaterial : seatMaterial
      );

      row.position.set(0, i * 1.2, i * 2.1);
      stand.add(row);
    }

    stand.position.set(-5, 0, -105);
    stand.rotation.y = 0.08;
    scene.add(stand);

    // Realistic GLB car
    let carTemplate: THREE.Group | null = null;

    const loader = new GLTFLoader();

    loader.load(
      "/cars/red-sports-car.glb",
      (gltf) => {
        carTemplate = gltf.scene;

        carTemplate.scale.setScalar(2.37);

        const bounds = new THREE.Box3().setFromObject(carTemplate);
        const center = bounds.getCenter(new THREE.Vector3());

        carTemplate.position.sub(center);

        const newBounds = new THREE.Box3().setFromObject(carTemplate);
        carTemplate.position.y -= newBounds.min.y;

        carTemplate.traverse((object) => {
          if (object instanceof THREE.Mesh) {
            object.castShadow = true;
            object.receiveShadow = true;

            if (object.material) {
              const materials = Array.isArray(object.material)
                ? object.material
                : [object.material];

              materials.forEach((material) => {
                if ("envMapIntensity" in material) {
                  (material as THREE.MeshStandardMaterial).envMapIntensity = 1.4;
                }
              });
            }
          }
        });

        drivers.forEach((driver) => {
          const model = carTemplate!.clone(true);
          driver.car.add(model);
        });

        setStatus("Sports car loaded. Ready to race!");
      },
      undefined,
      () => {
        setStatus("Car model load nahi hua. Check public/cars folder.");
      }
    );

    function createCar(): THREE.Group {
      const group = new THREE.Group();

      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(5.8, 9),
        new THREE.MeshBasicMaterial({
          color: 0x101010,
          transparent: true,
          opacity: 0.25,
        })
      );

      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.03;
      group.add(shadow);

      if (carTemplate) {
        group.add(carTemplate.clone(true));
      }

      return group;
    }

    const drivers: Driver[] = [];

    function addDriver(
      id: string,
      angle: number,
      lane: number,
      ai: boolean
    ) {
      const car = createCar();
      scene.add(car);

      const driver: Driver = {
        id,
        car,
        angle,
        lane,
        speed: ai ? 35 + Math.random() * 12 : 0,
        ai,
      };

      drivers.push(driver);

      if (carTemplate) {
        car.add(carTemplate.clone(true));
      }

      return driver;
    }

    const player = addDriver("you", -Math.PI / 2, 78, false);

    // AI opponents for solo racing
    const aiDrivers = [
      addDriver("ai-1", -Math.PI / 2 - 0.12, 73, true),
      addDriver("ai-2", -Math.PI / 2 - 0.25, 81, true),
      addDriver("ai-3", -Math.PI / 2 - 0.38, 76, true),
    ];

    function placeCar(driver: Driver) {
      const a = driver.angle;

      const x = Math.cos(a) * driver.lane;
      const z = Math.sin(a) * driver.lane * trackScale;

      driver.car.position.set(x, 0, z);

      const tangentX = -Math.sin(a);
      const tangentZ = Math.cos(a) * trackScale;

      driver.car.rotation.y = Math.atan2(-tangentX, -tangentZ);
    }

    drivers.forEach(placeCar);

    const clock = new THREE.Clock();

    let animationId = 0;
    let disposed = false;
    let currentSpeed = 0;
    let steering = 0;
    let lapAngle = player.angle;
    let lapCount = 0;
    let lastUiUpdate = 0;
    let lastBroadcast = 0;

    const remoteCars = new Map<string, Driver>();

    function animate() {
      if (disposed) return;

      animationId = requestAnimationFrame(animate);

      const delta = Math.min(clock.getDelta(), 0.035);
      const control = keys.current;

      if (gameRef.current?.started) {
        if (control.up) currentSpeed += 24 * delta;
        else currentSpeed -= 7 * delta;

        if (control.down) currentSpeed -= 34 * delta;

        currentSpeed = THREE.MathUtils.clamp(currentSpeed, 0, 72);

        const steerInput =
          (control.left ? 1 : 0) - (control.right ? 1 : 0);

        steering = THREE.MathUtils.lerp(
          steering,
          steerInput,
          4.5 * delta
        );

        player.angle += (currentSpeed / trackX) * delta;
        player.lane += steering * currentSpeed * 0.025 * delta;

        player.lane = THREE.MathUtils.clamp(player.lane, 70, 86);

        placeCar(player);

        if (player.angle - lapAngle >= Math.PI * 2) {
          lapAngle += Math.PI * 2;
          lapCount += 1;
          setLap(lapCount);
        }

        // Solo AI
        if (mode === "solo") {
          aiDrivers.forEach((driver, index) => {
            driver.angle +=
              (driver.speed / trackX) * delta;

            driver.lane = [73, 81, 76][index];

            placeCar(driver);
          });
        }

        // Multiplayer remote cars
        if (mode === "multi") {
          remoteRef.current.forEach((data, id) => {
            let remote = remoteCars.get(id);

            if (!remote) {
              remote = addDriver(id, data.angle, 74, false);
              remoteCars.set(id, remote);
            }

            remote.angle = THREE.MathUtils.lerp(
              remote.angle,
              data.angle,
              0.2
            );

            remote.speed = data.speed;
            placeCar(remote);
          });
        }

        // Chase camera
        const a = player.angle;

        const forwardX = -Math.sin(a);
        const forwardZ = Math.cos(a) * trackScale;

        const cameraTarget = new THREE.Vector3(
          player.car.position.x - forwardX * 17,
          8.5,
          player.car.position.z - forwardZ * 17
        );

        camera.position.lerp(cameraTarget, 3.2 * delta);

        camera.lookAt(
          player.car.position.x + forwardX * 7,
          1.5,
          player.car.position.z + forwardZ * 7
        );

        const now = performance.now();

        if (now - lastUiUpdate > 150) {
          setSpeed(Math.round(currentSpeed * 3.6));
          lastUiUpdate = now;
        }

        if (
          mode === "multi" &&
          channelRef.current &&
          now - lastBroadcast > 120
        ) {
          channelRef.current.send({
            type: "broadcast",
            event: "drive",
            payload: {
              id: gameRef.current.userId,
              angle: player.angle,
              speed: currentSpeed,
            },
          });

          lastBroadcast = now;
        }
      }

      renderer.render(scene, camera);
    }

    gameRef.current = {
      started: false,
      userId: null,
      start() {
        this.started = true;
      },
    };

    animate();

    function resize() {
      if (!mount.clientWidth || !mount.clientHeight) return;

      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();

      renderer.setSize(mount.clientWidth, mount.clientHeight);
    }

    window.addEventListener("resize", resize);

    return () => {
      disposed = true;

      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);

      if (channelRef.current) {
        createClient().removeChannel(channelRef.current);
        channelRef.current = null;
      }

      renderer.dispose();

      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();

          const material = object.material;

          if (Array.isArray(material)) {
            material.forEach((item) => item.dispose());
          } else {
            material.dispose();
          }
        }
      });

      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }

      gameRef.current = null;
    };
  }, []);

  async function startRace() {
    setLoading(true);

    if (mode === "multi") {
      try {
        const supabase = createClient();

        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          setStatus("Multiplayer ke liye member login karein.");
          setLoading(false);
          return;
        }

        if (channelRef.current) {
          await supabase.removeChannel(channelRef.current);
        }

        const channel = supabase.channel("mk-gym-race-room", {
          config: {
            presence: { key: user.id },
            broadcast: { self: false },
          },
        });

        channel.on("broadcast", { event: "drive" }, ({ payload }) => {
          if (payload?.id && payload.id !== user.id) {
            remoteRef.current.set(payload.id, {
              angle: payload.angle,
              speed: payload.speed,
            });
          }
        });

        channel.on("presence", { event: "sync" }, () => {
          const state = channel.presenceState();
          setPlayers(Object.keys(state).length);
        });

        channel.subscribe(async (state) => {
          if (state === "SUBSCRIBED") {
            await channel.track({
              userId: user.id,
              joinedAt: Date.now(),
            });

            setStatus("Multiplayer room connected");
            gameRef.current.userId = user.id;
            gameRef.current.start();
            setStarted(true);
          }
        });

        channelRef.current = channel;
      } catch {
        setStatus("Multiplayer connection failed.");
      }
    } else {
      setStatus("Solo race started");
      setPlayers(1);
      gameRef.current?.start();
      setStarted(true);
    }

    setLoading(false);
  }

  useEffect(() => {
    const keyMap: Record<string, keyof typeof keys.current> = {
      ArrowUp: "up",
      ArrowDown: "down",
      ArrowLeft: "left",
      ArrowRight: "right",
      w: "up",
      s: "down",
      a: "left",
      d: "right",
    };

    const down = (event: KeyboardEvent) => {
      const key = keyMap[event.key];

      if (key) {
        keys.current[key] = true;
        event.preventDefault();
      }
    };

    const up = (event: KeyboardEvent) => {
      const key = keyMap[event.key];

      if (key) keys.current[key] = false;
    };

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);

    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  function hold(
    key: keyof typeof keys.current,
    value: boolean
  ) {
    keys.current[key] = value;
  }

  return (
    <main className="racePage">
      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          background: #101820;
        }

        .racePage {
          min-height: 100vh;
          background: #101820;
          color: #fff;
          font-family: Arial, sans-serif;
          overflow: hidden;
        }

        .raceHeader {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 20px;
          background: #101c2c;
          border-bottom: 1px solid #344456;
        }

        .raceLogo {
          color: #c6a66b;
          font-size: 22px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        .raceBack {
          color: #f3efe6;
          text-decoration: none;
          font-size: 13px;
        }

        .raceMenu {
          display: flex;
          justify-content: center;
          gap: 10px;
          padding: 14px;
        }

        .raceMenu button {
          padding: 12px 22px;
          border: 1px solid #c6a66b;
          border-radius: 9px;
          background: #1c3043;
          color: white;
          font-weight: 800;
        }

        .raceMenu button.active {
          background: #c6a66b;
          color: #101820;
        }

        .raceStats {
          display: flex;
          justify-content: center;
          gap: 12px;
          padding: 10px;
        }

        .raceStat {
          min-width: 95px;
          padding: 12px 16px;
          text-align: center;
          background: #1c3043;
          border: 1px solid #344456;
          border-radius: 13px;
        }

        .raceStat small {
          display: block;
          color: #b5c1ce;
          font-size: 11px;
          margin-bottom: 6px;
        }

        .raceStat strong {
          color: #c6a66b;
          font-size: 25px;
        }

        .raceCanvas {
          height: min(66vh, 720px);
          min-height: 370px;
          width: 100%;
          overflow: hidden;
        }

        .raceCanvas canvas {
          width: 100%;
          height: 100%;
          display: block;
        }

        .raceStatus {
          text-align: center;
          color: #c6a66b;
          padding: 12px;
          font-size: 13px;
        }

        .startButton {
          display: block;
          margin: 8px auto 14px;
          padding: 15px 45px;
          background: #c6a66b;
          color: #101820;
          border: none;
          border-radius: 10px;
          font-size: 16px;
          font-weight: 900;
        }

        .startButton:disabled {
          opacity: 0.6;
        }

        .raceControls {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          max-width: 550px;
          margin: auto;
          padding: 10px 20px 28px;
        }

        .controlGroup {
          display: flex;
          gap: 10px;
        }

        .controlButton {
          width: 68px;
          height: 68px;
          border: 1px solid #c6a66b;
          border-radius: 15px;
          background: #1c3043;
          color: white;
          font-size: 25px;
          touch-action: none;
          user-select: none;
        }

        .controlButton:active {
          background: #c6a66b;
          color: #101820;
        }

        @media (min-width: 900px) {
          .raceCanvas {
            height: 650px;
          }
        }

        @media (max-width: 420px) {
          .raceStat {
            min-width: 82px;
            padding: 10px;
          }

          .raceControls {
            padding-left: 12px;
            padding-right: 12px;
          }

          .controlButton {
            width: 59px;
            height: 62px;
          }
        }
      `}</style>

      <header className="raceHeader">
        <div className="raceLogo">MK RACING</div>
        <a href="/" className="raceBack">
          ← BACK TO GYM
        </a>
      </header>

      {!started && (
        <div className="raceMenu">
          <button
            className={mode === "solo" ? "active" : ""}
            onClick={() => setMode("solo")}
          >
            SOLO RACE
          </button>

          <button
            className={mode === "multi" ? "active" : ""}
            onClick={() => setMode("multi")}
          >
            MULTIPLAYER
          </button>
        </div>
      )}

      <section className="raceStats">
        <div className="raceStat">
          <small>SPEED</small>
          <strong>{speed}</strong>
          <small>KM/H</small>
        </div>

        <div className="raceStat">
          <small>LAP</small>
          <strong>{lap}</strong>
        </div>

        <div className="raceStat">
          <small>PLAYERS</small>
          <strong>{players}</strong>
        </div>
      </section>

      <div className="raceCanvas" ref={mountRef} />

      <div className="raceStatus">{status}</div>

      {!started && (
        <button
          className="startButton"
          onClick={startRace}
          disabled={loading}
        >
          {loading ? "CONNECTING..." : "START RACE"}
        </button>
      )}

      <div className="raceControls">
        <div className="controlGroup">
          <button
            className="controlButton"
            onPointerDown={() => hold("left", true)}
            onPointerUp={() => hold("left", false)}
            onPointerLeave={() => hold("left", false)}
            onPointerCancel={() => hold("left", false)}
          >
            ←
          </button>

          <button
            className="controlButton"
            onPointerDown={() => hold("right", true)}
            onPointerUp={() => hold("right", false)}
            onPointerLeave={() => hold("right", false)}
            onPointerCancel={() => hold("right", false)}
          >
            →
          </button>
        </div>

        <div className="controlGroup">
          <button
            className="controlButton"
            onPointerDown={() => hold("down", true)}
            onPointerUp={() => hold("down", false)}
            onPointerLeave={() => hold("down", false)}
            onPointerCancel={() => hold("down", false)}
          >
            ▼
          </button>

          <button
            className="controlButton"
            onPointerDown={() => hold("up", true)}
            onPointerUp={() => hold("up", false)}
            onPointerLeave={() => hold("up", false)}
            onPointerCancel={() => hold("up", false)}
          >
            ▲
          </button>
        </div>
      </div>
    </main>
  );
}
