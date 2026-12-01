"use client";

/** Business logic of the staff: hiring, firing, nicknames and rest. */
import { useCallback, useMemo } from "react";
import * as rules from "@/lib/agencyRules";
import { changeAgency } from "@/lib/store/slices/workspaceSlice";
import { useAppDispatch, useAppSelector } from "@/lib/store/store";
import type { Agency, Ghost } from "@/lib/types";

export function useAgency() {
  const dispatch = useAppDispatch();
  const agency = useAppSelector((state) => state.workspace.agency);

  const apply = useCallback(
    (change: (current: Agency) => Agency) => dispatch(changeAgency(change)).unwrap(),
    [dispatch],
  );

  const contracts = useMemo(
    () => Object.values(agency?.staff ?? {}).sort((a, b) => a.hiredAt - b.hiredAt),
    [agency?.staff],
  );

  const hire = useCallback((ghost: Ghost) => apply((a) => rules.hire(a, ghost, Date.now())), [apply]);
  const fire = useCallback((id: number) => apply((a) => rules.fire(a, id)), [apply]);
  const rename = useCallback((id: number, name: string) => apply((a) => rules.rename(a, id, name)), [apply]);
  const rest = useCallback((id: number) => apply((a) => rules.rest(a, id)), [apply]);
  const dayOff = useCallback(() => apply(rules.dayOff), [apply]);

  return { agency, contracts, hire, fire, rename, rest, dayOff };
}
