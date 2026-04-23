export async function pushBomToErpMock(bomNo: string) {
  return {
    status: "pending_confirmation",
    message: "mock ERP 已生成预推送结果，正式推送需要人工确认。",
    erpBillNo: `MOCK-K3-${bomNo}`,
  };
}
