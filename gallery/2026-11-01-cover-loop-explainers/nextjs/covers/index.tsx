"use client";

import type { ComponentType } from "react";
import type { CoverProps } from "./CoverFrame";
import TerrainCover from "./TerrainCover";
import StepsCover from "./StepsCover";
import FoldersCover from "./FoldersCover";
import PlanesCover from "./PlanesCover";
import LedgerCover from "./LedgerCover";
import NodesCover from "./NodesCover";

export type CoverKind = "terrain" | "steps" | "folders" | "planes" | "ledger" | "nodes";
export type { CoverProps };
export { freezeCovers, setCoversPaused, coversPaused, LOOP_S, COVER_SPEED } from "./clock";

export const COVERS: Record<CoverKind, ComponentType<CoverProps>> = {
  terrain: TerrainCover,
  steps: StepsCover,
  folders: FoldersCover,
  planes: PlanesCover,
  ledger: LedgerCover,
  nodes: NodesCover,
};

/** An animated 16:10 cover: an SVG loop of the mechanism it names. */
export default function Cover({ kind, ...props }: CoverProps & { kind: CoverKind }) {
  const C = COVERS[kind];
  return <C {...props} />;
}
