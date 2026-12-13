import { draw } from "./draw";
import { createScene } from "./mesh";

const surface = new OffscreenCanvas(1,1);
let render: ReturnType<typeof createScene> | undefined;
self.onmessage = ({data}) => {
  if (render === undefined) render = createScene(surface, data.compact);
  const { side, mode, time, tilt, yaw } = data;
  if (surface.width !== side) surface.width = surface.height = side;
  if (render) render(mode,time,tilt,yaw);
  else {
    const ctx = surface.getContext("2d")!;
    ctx.setTransform(side/800,0,0,side/800,side/2,side/2);
    ctx.globalCompositeOperation = "lighter";
    draw(ctx,mode,time,tilt,yaw);
  }
  const image = surface.transferToImageBitmap();
  self.postMessage({image,renderer:render?"webgl2":"canvas"}, { transfer: [image] });
};
