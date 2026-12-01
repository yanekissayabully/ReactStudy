"use client";

import { useCallback } from "react";
import { loadWorkspace } from "@/lib/store/slices/workspaceSlice";
import { useAppDispatch, useAppSelector } from "@/lib/store/store";

export function useWorkspace() {
  const dispatch = useAppDispatch();
  const workspace = useAppSelector((state) => state.workspace);
  const retry = useCallback(() => void dispatch(loadWorkspace()), [dispatch]);

  return { ...workspace, ready: workspace.agency !== null, retry };
}
