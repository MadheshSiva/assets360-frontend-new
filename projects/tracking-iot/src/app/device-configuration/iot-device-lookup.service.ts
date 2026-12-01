import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { IoTDeviceRecord } from '../shared/iot-device';
import { demo } from '../shared/tracking-api';
import { liveDevices } from '../device-management/iot-devices.data';

/**
 * A registered IoT device, flattened (battery as batteryLevel). Read-only here: the IoT Device Management page owns
 * create / update / delete.
 */
export type IoTDeviceDto = IoTDeviceRecord;

/** Device type the API gives gateways (the devices other devices report through). */
export const GATEWAY_TYPE = 'Gateway';

/** Whether an IoT device runs the given firmware-inventory model ("EM300-TH" matches "Milesight EM300-TH" either way round). */
export function sameModel(deviceModel: string | null | undefined, firmwareModel: string | null | undefined): boolean {
  const a = (deviceModel ?? '').trim().toLowerCase();
  const b = (firmwareModel ?? '').trim().toLowerCase();
  if (!a || !b) return false;
  return a === b || a.endsWith(' ' + b) || b.endsWith(' ' + a);
}

/** Read-only access to the demo IoT device registry (device-management/iot-devices.data.ts). */
@Injectable({ providedIn: 'root' })
export class IoTDeviceLookupService {
  /** Every registered device. */
  list(): Observable<IoTDeviceDto[]> {
    return demo(liveDevices());
  }
}
