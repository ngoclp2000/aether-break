export const PUMP_STATION = 22;
export const PIPE_JUNCTION = 23;
export const DEEP_SLUICE = 24;

export const PUMP_ROUTES = {
  water: { title: 'Đường ống ngập', task: 'Giữ nhánh xả để đưa nước về bể', outcome: 'Trạm bơm đã hạ mực nước. Hộc xả dưới Cửa Xả Sâu đã lộ.', guards: ['spore', 'burrow', 'hound'] },
  workshop: { title: 'Lối kho tời', task: 'Cắt chốt Trụ Khiên trong kho tời', outcome: 'Kho tời đã thông. Trụ Khiên cuối tuyến được chuyển xuống Cửa Xả Sâu.', guards: ['guard', 'guard', 'aegis', 'sniper'] },
};

export const FORGE_PLANS = {
  maul: {
    title: 'Lõi Dội Va', stage: PUMP_STATION,
    source: 'Hộ tống thợ máy Định về trạm rồi báo với người giữ bơm ở ải 22.',
    effect: 'Cú cuối lan xa hơn. Mỗi quái trong vùng chấn động đều có thể vỡ khiên trước.',
  },
  bow: {
    title: 'Dây Cung Xuyên Tuyến', stage: PIPE_JUNCTION,
    source: 'Mở Lối kho tời và báo lại cho người giữ trạm ở ải 23.',
    effect: 'Phát cuối đổi hai mũi bắn lệch thành một mũi xuyên hàng. Hiệu ứng bắn tỏa khi lên cấp có thể thêm hai mũi thường.',
  },
};

export function pumpField(chapter, region, route, rescued) {
  const { guide, objectives, boss } = region;
  const devices = [], water = [];
  let mechanic = null;
  if (chapter === PIPE_JUNCTION) {
    const [flood, workshop] = objectives;
    water.push({ x: flood.x, y: flood.y + 34, radius: 148, current: true });
    for (const side of [-1, 1]) {
      const x = workshop.x + side * 107, y = workshop.y + 30;
      devices.push({ x, y, kind: 'rack', barrier: { x: x - 16, y: y - 64, width: 32, height: 128, landmark: true } });
    }
    if (rescued) {
      const cabin = { x: guide.x - 95, y: guide.y - 24 };
      const landing = { x: workshop.x + 148, y: workshop.y + 110 };
      devices.push({ ...cabin, kind: 'lift', label: 'Đi thang hàng tới kho tời', landing },
        { ...landing, kind: 'lift', label: 'Đi thang hàng về trạm', landing: cabin });
      mechanic = { x: guide.x - 80, y: guide.y + 49, name: 'Định',
        line: 'Tôi đã sửa thang hàng. Nó đưa bạn tới gần kho tời. Đội canh vẫn ở trong kho.' };
    }
  }
  if (chapter === DEEP_SLUICE && route === 'water') {
    devices.push({ x: boss.x + 120, y: boss.y + 102, kind: 'backflow', label: 'Mở hộc xả dưới sàn' });
    water.push({ x: boss.x + 33, y: boss.y + 33, radius: 135, dry: true });
  }
  return { devices, water, mechanic };
}
