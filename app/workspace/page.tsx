import { Navigation } from "@/components/layout/Navigation";
import Desk from "./Desk";
import "./desk.css";
export const metadata = { title: "After hours · 3D workspace", alternates: { canonical: "/workspace" } };
export default function Workspace() {
  return (
    <>
      <Navigation />
      <Desk />
    </>
  );
}
