// Contrato do adaptador de mensageria (WhatsApp). Ver docs/adr/0002-messaging-provider.md.
export interface MessagingProvider {
  readonly mode: "MOCK" | "OFFICIAL" | "QR_CODE";
  send(input: { to: string; body: string }): Promise<{ externalId: string }>;
}

export class MockMessagingProvider implements MessagingProvider {
  readonly mode = "MOCK" as const;

  async send(input: { to: string; body: string }) {
    return { externalId: `mock_${Date.now()}` };
  }
}
