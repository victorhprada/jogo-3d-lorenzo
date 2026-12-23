// DualSense motion sensors over WebHID (Chrome and Edge). The Gamepad API does not expose them.
// shortcut: USB reports and nominal sensor scale only, add report 0x31 and calibration if Bluetooth or drift matters.

interface HidDevice extends EventTarget { opened: boolean; open(): Promise<void> }
interface Hid extends EventTarget {
  getDevices(): Promise<HidDevice[]>;
  requestDevice(options: { filters: { vendorId: number; productId: number }[] }): Promise<HidDevice[]>;
}
type HidReport = Event & { reportId: number; data: DataView };

const DUALSENSE = [0x0ce6, 0x0df2].map((productId) => ({ vendorId: 0x054c, productId }));
const GYRO = Math.PI / 180 / 16.384, ACCEL = 1 / 8192; // to rad/s and g
const STILL = 0.02; // rad/s, hides sensor drift
const SHAKE = 1.5; // g, on top of gravity
const SHAKE_GAP = 700; // ms

// Controller axes: X right, Y up, Z towards the player. Rotations are counterclockwise around them.
export function createSensors() {
  let up: number[] | null = null; // smoothed accelerometer: points away from the ground
  let last = 0, shakeWait = 0, yaw = 0, pitch = 0;
  let shake: 'dodge' | 'slam' | null = null;
  return {
    feed(data: DataView, now: number) {
      const read = (at: number, scale: number) => [0, 2, 4].map((i) => data.getInt16(at + i, true) * scale);
      const gyro = read(15, GYRO), accel = read(21, ACCEL);
      const dt = up ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      if (Math.abs(gyro[0]) > STILL) pitch += gyro[0] * dt;
      if (Math.abs(gyro[1]) > STILL) yaw += gyro[1] * dt;
      const before = up ?? accel, blend = 1 - Math.exp(-dt / 0.1);
      const [x, y, z] = accel.map((a, i) => a - before[i]);
      up = before.map((u, i) => u + (accel[i] - u) * blend);
      if (Math.hypot(x, y, z) > SHAKE && now >= shakeWait) {
        shake = Math.abs(x) > Math.max(Math.abs(y), Math.abs(z)) ? 'dodge' : 'slam';
        shakeWait = now + SHAKE_GAP;
      }
    },
    /** Movement since the last call, in radians (left and up positive), and any shake. */
    take() {
      const moved = { yaw, pitch, shake };
      yaw = pitch = 0;
      shake = null;
      return moved;
    },
    /** Current tilt in radians, right and nose-up positive; null without sensor data. */
    tilt() {
      return up && { roll: Math.atan2(-up[0], Math.hypot(up[1], up[2])), pitch: Math.atan2(-up[2], Math.hypot(up[0], up[1])) };
    },
    reset() { up = null; yaw = pitch = 0; shake = null; },
  };
}

/** Asks for the controller when needed (call it from a click). False when there is no permission or no USB data. */
export async function connectSensors(sensors: ReturnType<typeof createSensors>): Promise<boolean> {
  if (sensors.tilt()) return true;
  const hid = (navigator as Navigator & { hid?: Hid }).hid;
  if (!hid) return false;
  try {
    const known = await hid.getDevices();
    const devices = known.length ? known : await hid.requestDevice({ filters: DUALSENSE });
    for (const device of devices) {
      if (device.opened) continue;
      await device.open();
      device.addEventListener('inputreport', (e) => {
        const { reportId, data, timeStamp } = e as HidReport;
        if (reportId === 1 && data.byteLength >= 27) sensors.feed(data, timeStamp);
      });
    }
    hid.addEventListener('disconnect', sensors.reset);
    for (let i = 0; i < 20 && !sensors.tilt(); i++) await new Promise((done) => setTimeout(done, 50));
  } catch (error) {
    console.warn('Sensor do controle indisponível', error);
  }
  return sensors.tilt() !== null;
}
