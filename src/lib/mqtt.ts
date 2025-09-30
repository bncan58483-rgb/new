export function publishMQTT(topic: string, message: any): void {
  console.log(`[MQTT Stub] Publishing to ${topic}:`, message);
}

export function getMQTTClient(): any {
  console.log('[MQTT Stub] Client not yet implemented');
  return null;
}
