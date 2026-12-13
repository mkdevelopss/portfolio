"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { projects } from "@/data/projects";
import type { ProjectStatus } from "@/data/types";
import { clientKey } from "@/lib/request";
import { checkPassword, createSession, destroySession, isSignedIn } from "@/lib/session";
import {
  deleteMessage,
  getSettings,
  hitRateLimit,
  saveSettings,
  setMessageRead,
  type ProjectOverride,
} from "@/lib/store";

export interface LoginState {
  error?: string;
}

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const key = clientKey(await headers());
  const allowed = await hitRateLimit("login", key, 8, 15 * 60 * 1000).catch(() => true);
  if (!allowed) return { error: "Too many attempts. Wait 15 minutes and try again." };

  const password = String(formData.get("password") ?? "");
  if (!checkPassword(password)) return { error: "That password is not correct." };

  await createSession();
  redirect("/admin");
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/admin/login");
}

async function requireAdmin(): Promise<void> {
  if (!(await isSignedIn())) redirect("/admin/login");
}

export async function toggleRead(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const read = formData.get("read") === "true";
  await setMessageRead(id, read);
  revalidatePath("/admin");
}

export async function removeMessage(formData: FormData): Promise<void> {
  await requireAdmin();
  await deleteMessage(String(formData.get("id") ?? ""));
  revalidatePath("/admin");
}

export interface SaveState {
  saved?: string;
  error?: string;
}

export async function saveRepos(_prev: SaveState, formData: FormData): Promise<SaveState> {
  await requireAdmin();
  const names = formData.getAll("repo").map(String).slice(0, 200);
  const pinned = names.filter((name) => formData.get(`pin:${name}`) === "on");
  const hidden = names.filter((name) => formData.get(`hide:${name}`) === "on");
  const settings = await getSettings();
  await saveSettings({ ...settings, pinnedRepos: pinned, hiddenRepos: hidden });
  revalidatePath("/");
  revalidatePath("/admin");
  return { saved: `Saved. ${pinned.length} pinned, ${hidden.length} hidden.` };
}

const statuses: ProjectStatus[] = ["completed", "in-progress", "planned"];

export async function saveProjects(_prev: SaveState, formData: FormData): Promise<SaveState> {
  await requireAdmin();
  const overrides: Record<string, ProjectOverride> = {};
  for (const project of projects) {
    const status = String(formData.get(`status:${project.slug}`) ?? project.status) as ProjectStatus;
    const summary = String(formData.get(`summary:${project.slug}`) ?? "").trim().slice(0, 600);
    overrides[project.slug] = {
      status: statuses.includes(status) ? status : project.status,
      featured: formData.get(`featured:${project.slug}`) === "on",
      hidden: formData.get(`hidden:${project.slug}`) === "on",
      summary: summary && summary !== project.summary ? summary : undefined,
    };
  }
  const settings = await getSettings();
  await saveSettings({ ...settings, projects: overrides });
  revalidatePath("/projects", "layout");
  revalidatePath("/services");
  revalidatePath("/lab");
  revalidatePath("/cinema", "layout");
  revalidatePath("/");
  revalidatePath("/admin");
  return { saved: "Project changes saved and published." };
}

export async function refreshGithub(): Promise<void> {
  await requireAdmin();
  revalidateTag("github", "max");
  revalidatePath("/");
  revalidatePath("/admin");
}
