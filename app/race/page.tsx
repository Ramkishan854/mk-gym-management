
"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { createClient } from "@/lib/supabase-browser";

type GameMode = "solo" | "multi";

type Driver = {
  id: string;
  car: THREE.Group;
  angle: number;
  radius: number;
  speed: number;
  color: number;
  ai: boolean;
};

export default function RacePage() {
  const mountRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<any>(null);

  const [mode, setMode] = useState<GameMode>("solo");
  const [started, setStarted] = useState(false);
  const [speed, setSpeed] = useState(0);
  const [lap, setLap] = useState(1);
  const [status, setStatus] = useState("Ready to race");
  const [players, setPlayers] = useState(1);
  const [loading, setLoading] = useState(false);

  const keys = useRef({
    up: false,
    down: false,
    left: false,
    right: false,
  });

  const modeRef = useRef<GameMode>("solo");

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  function makeCar(color: number) {
    const group = new THREE.Group();

    const bodyMaterial = new THREE.MeshStandardMaterial({
      color,
      metalness: 0.75,
      roughness: 0.23,
    });

    const glassMaterial = new THREE.MeshStandardMaterial({
      color: 0x101d2b,
      metalness: 0.8,
      roughness: 0.12,
    });

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.48, 3.8),
      bodyMaterial
    );
    body.position.y = 0.65;
    group.add(body);

    const hood = new THREE.Mesh(
      new THREE.BoxGeometry(1.65, 0.16, 1.15),
      bodyMaterial
    );
    hood.position.set(0, 0.91, -1.15);
    group.add(hood);

    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 0.65, 1.75),
      glassMaterial
    );
    cabin.position.set(0, 1.12, 0.25);
    group.add(cabin);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 0.1, 1.2),
      bodyMaterial
    );
    roof.position.set(0, 1.49, 0.3);
    group.add(roof);

    const wheelMaterial = new THREE.MeshStandardMaterial({
      color: 0x101010,
      roughness: 0.85,
    });

    const rimMaterial = new THREE.MeshStandardMaterial({
      color: 0xc2c2c2,
      metalness: 0.9,
      roughness: 0.2,
    });

    for (const x of [-0.91, 0.91]) {
      for (const z of [-1.15, 1.15]) {
        const wheel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.39, 0.39, 0.23, 24),
          wheelMaterial
        );

        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(x, 0.4, z);
        group.add(wheel);

        const rim = new THREE.Mesh(
          new THREE.CylinderGeometry(0.2, 0.2, 0.24, 20),
          rimMaterial
        );

        rim.rotation.z = Math.PI / 2;
        rim.position.set(x * 1.01, 0.4, z);
        group.add(rim);
      }
    }

    const headlightMaterial = new THREE.MeshBasicMaterial({
      color: 0xdff5ff,
    });

    for (const x of [-0.58, 0.58]) {
      const light = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.13, 0.08),
        headlightMaterial
      );
      light.position.set(x, 0.73, -1.94);
      group.add(light);
    }

    const tailMaterial = new THREE.MeshBasicMaterial({
      color: 0xff1515,
    });

    for (const x of [-0.58, 0.58]) {
      const light = new THREE.Mesh(
        new THREE.BoxGeometry(0.43, 0.13, 0.08),
        tailMaterial
      );
      light.position.set(x, 0.73, 1.94);
      group.add(light);
    }

    return group;
  }

  useEffect(() => {
    if (!mountRef.current) return;

    const mount = mountRef.current;
    const scene = new THREE.Scene();

    scene.background = new THREE.Color(0x8ca4b4);
    scene.fog = new THREE.Fog(0x8ca4b4, 45, 150);

    const camera = new THREE.PerspectiveCamera(
      65,
      mount.clientWidth / mount.clientHeight,
      0.1,
      300
    );

    camera.position.set(0, 7, 12);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    mount.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x48545c, 2));

    const sunlight = new THREE.DirectionalLight(0xffffff, 3);
    sunlight.position.set(20, 30, 15);
    sunlight.castShadow = true;
    scene.add(sunlight);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(250, 250),
      new THREE.MeshStandardMaterial({
        color: 0x385344,
        roughness: 1,
      })
    );

    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.08;
    ground.receiveShadow = true;
    scene.add(ground);

    const road = new THREE.Mesh(
      new THREE.RingGeometry(17, 27, 128),
      new THREE.MeshStandardMaterial({
        color: 0x282d33,
        roughness: 0.95,
      })
    );

    road.rotation.x = -Math.PI / 2;
    road.position.y = 0.02;
    road.scale.set(1, 0.68, 1);
    scene.add(road);

    const centerGrass = new THREE.Mesh(
      new THREE.CircleGeometry(17, 96),
      new THREE.MeshStandardMaterial({ color: 0x416447 })
    );

    centerGrass.rotation.x = -Math.PI / 2;
    centerGrass.scale.set(1, 0.68, 1);
    centerGrass.position.y = 0.01;
    scene.add(centerGrass);

    const trackRadiusX = 22;
    const trackRadiusZ = 15;

    const lineMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
    });

    for (const radius of [17.3, 26.7]) {
      const points: THREE.Vector3[] = [];

      for (let i = 0; i <= 128; i++) {
        const a = (i / 128) * Math.PI * 2;
        points.push(
          new THREE.Vector3(
            Math.cos(a) * trackRadiusX * (radius / 22),
            0.07,
            Math.sin(a) * trackRadiusZ * (radius / 22)
          )
        );
      }

      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      scene.add(new THREE.Line(geometry, lineMaterial));
    }

    const drivers: Driver[] = [];

    const mainCar = makeCar(0xd9d9d9);
    scene.add(mainCar);

    drivers.push({
      id: "you",
      car: mainCar,
      angle: 0,
      radius: 22,
      speed: 0,
      color: 0xd9d9d9,
      ai: false,
    });

    const aiColors = [0xc6a66b, 0x1677dd, 0x27a36a];

    aiColors.forEach((color, index) => {
      const car = makeCar(color);
      scene.add(car);

      drivers.push({
        id: `ai-${index}`,
        car,
        angle: -0.25 - index * 0.12,
        radius: 22 + (index - 1) * 2.3,
        speed: 0.35 + Math.random() * 0.12,
        color,
        ai: true,
      });
    });

    function positionCar(driver: Driver) {
      const x = Math.cos(driver.angle) * trackRadiusX;
      const z = Math.sin(driver.angle) * trackRadiusZ;

      driver.car.position.set(x, 0, z);

      driver.car.rotation.y =
        -driver.angle + Math.PI / 2;
    }

    drivers.forEach(positionCar);

    const clock = new THREE.Clock();

    let frame = 0;
    let animationId = 0;
    let currentSpeed = 0;
    let steering = 0;
    let previousAngle = 0;
    let lastLapTime = 0;
    let disposed = false;

    const resize = () => {
      if (!mount.clientWidth || !mount.clientHeight) return;

      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();

      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };

    window.addEventListener("resize", resize);

    function animate() {
      if (disposed) return;

      animationId = requestAnimationFrame(animate);

      const delta = Math.min(clock.getDelta(), 0.04);
      const player = drivers[0];

      const control = keys.current;

      if (startedRef.current) {
        if (control.up) currentSpeed += 0.85 * delta;
        else currentSpeed -= 0.4 * delta;

        if (control.down) currentSpeed -= 1.2 * delta;

        currentSpeed = THREE.MathUtils.clamp(
          currentSpeed,
          -0.25,
          1.65
        );

        const steerInput =
          (control.left ? 1 : 0) -
          (control.right ? 1 : 0);

        steering = THREE.MathUtils.lerp(
          steering,
          steerInput,
          4 * delta
        );

        player.angle +=
          (currentSpeed / 22) * delta * 4.2;

        player.angle +=
          steering * currentSpeed * delta * 0.045;

        const trackPosition = player.angle;

        if (
          trackPosition - previousAngle > Math.PI * 1.8 &&
          performance.now() - lastLapTime > 3000
        ) {
          lastLapTime = performance.now();
          setLap((value) => value + 1);
        }

        previousAngle = trackPosition;
        player.radius = THREE.MathUtils.clamp(
          player.radius,
          19,
          25
        );

        positionCar(player);

        const cameraOffset = new THREE.Vector3(
          Math.sin(player.angle) * 10,
          6,
          Math.cos(player.angle) * 10
        );

        const desiredCamera = player.car.position
          .clone()
          .add(cameraOffset);

        camera.position.lerp(desiredCamera, 3 * delta);

        camera.lookAt(
          player.car.position.x,
          0.8,
          player.car.position.z
        );

        drivers.forEach((driver, index) => {
          if (!driver.ai) return;

          driver.angle +=
            driver.speed * delta * 0.18;

          positionCar(driver);
        });
      }

      frame++;

      if (frame % 8 === 0) {
        setSpeed(Math.round(Math.abs(currentSpeed) * 190));
      }

      renderer.render(scene, camera);
    }

    const startedRefValue = () => startedRef.current;
    const startedRef = { current: started };

    gameRef.current = {
      scene,
      renderer,
      drivers,
      start() {
        startedRef.current = true;
      },
    };

    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);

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

  const startGame = async () => {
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

        const channel = supabase.channel("mk-gym-race-room", {
          config: {
            presence: { key: user.id },
            broadcast: { self: true },
          },
        });

        channel.subscribe((state) => {
          if (state === "SUBSCRIBED") {
            channel.track({
              userId: user.id,
              joinedAt: Date.now(),
            });

            setStatus("Multiplayer room connected");
            setPlayers(2);
          }
        });

        gameRef.current.channel = channel;
      } catch {
        setStatus("Multiplayer connection failed.");
        setLoading(false);
        return;
      }
    } else {
      setStatus("Solo race started");
      setPlayers(1);
    }

    gameRef.current?.start();
    setStarted(true);
    setLoading(false);
  };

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

  const hold = (
    key: keyof typeof keys.current,
    value: boolean
  ) => {
    keys.current[key] = value;
  };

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
          color: white;
          font-family: Arial, sans-serif;
          overflow: hidden;
        }

        .raceHeader {
          height: 65px;
          padding: 0 18px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #101c2c;
          border-bottom: 1px solid #344456;
        }

        .raceLogo {
          font-size: 23px;
          font-weight: 900;
          color: #c6a66b;
          letter-spacing: 2px;
        }

        .raceBack {
          color: white;
          text-decoration: none;
          font-size: 13px;
        }

        .raceMenu {
          padding: 14px;
          display: flex;
          gap: 10px;
          justify-content: center;
          flex-wrap: wrap;
        }

        .raceMenu button {
          background: #1c3043;
          border: 1px solid #c6a66b;
          border-radius: 8px;
          padding: 12px 22px;
          color: white;
          font-weight: bold;
        }

        .raceMenu button.active {
          background: #c6a66b;
          color: #101820;
        }

        .raceStats {
          display: flex;
          justify-content: center;
          gap: 12px;
          padding: 8px;
        }

        .raceStat {
          background: #1c3043;
          border: 1px solid #344456;
          border-radius: 9px;
          min-width: 95px;
          padding: 10px;
          text-align: center;
        }

        .raceStat small {
          display: block;
          color: #a9b8c5;
          font-size: 10px;
          margin-bottom: 5px;
        }

        .raceStat strong {
          font-size: 20px;
          color: #c6a66b;
        }

        .raceCanvas {
          width: 100%;
          height: min(63vh, 580px);
          min-height: 330px;
          position: relative;
          overflow: hidden;
        }

        .raceCanvas canvas {
          display: block;
          width: 100%;
          height: 100%;
        }

        .raceStatus {
          text-align: center;
          color: #c6a66b;
          font-size: 12px;
          padding: 10px;
        }

        .startButton {
          display: block;
          margin: 8px auto 15px;
          background: #c6a66b;
          color: #101820;
          font-weight: 900;
          border: none;
          border-radius: 8px;
          padding: 15px 40px;
          font-size: 16px;
        }

        .raceControls {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 24px 28px;
          max-width: 500px;
          margin: auto;
        }

        .controlGroup {
          display: flex;
          gap: 10px;
        }

        .controlButton {
          width: 65px;
          height: 65px;
          border: 1px solid #c6a66b;
          border-radius: 15px;
          background: #1c3043;
          color: white;
          font-size: 24px;
          touch-action: none;
          user-select: none;
        }

        .controlButton:active {
          background: #c6a66b;
          color: #101820;
        }

        @media (min-width: 850px) {
          .raceCanvas {
            height: 580px;
          }
        }
      `}</style>

      <header className="raceHeader">
        <div className="raceLogo">MK RACING</div>
        <a className="raceBack" href="/">← BACK TO GYM</a>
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
          onClick={startGame}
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
