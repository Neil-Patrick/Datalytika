"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { copy } from "@/content/copy";
import type { Sample } from "@/content/samples";
import { useAnalysisWorker } from "@/hooks/useAnalysisWorker";
import { useLoadingBar } from "@/hooks/useLoadingBar";
import { countByStatus, evaluate, hasRequirements } from "@/lib/evaluate";
import {
  EMPTY_DRAFT,
  parseRequirements,
  type FieldError,
  type FieldKey,
  type RequirementsDraft,
} from "@/lib/requirements";
import type { FitReport } from "@/lib/types";
import { FileDropZone } from "./FileDropZone";
import { SamplePicker } from "./SamplePicker";
import { StatusRegion } from "./StatusRegion";
import { scrollToElement } from "./smoothScroll";
import { ToolActionsContext, type ToolActions } from "./ToolActions";
import { buttonPrimary, buttonSecondary, sheet, sheetHeading } from "./ui";

/*
 * The results views (form, report, export, profile, charts) only show once a
 * file is analyzed, so they load as one separate chunk instead of with the
 * page. start() begins that download as soon as a file is chosen; the
 * analysis and the loading bar's fill of about a second give it time to
 * arrive before the results show.
 */
const loadResults = () => import("./results");
const RequirementsForm = dynamic(() => loadResults().then((m) => m.RequirementsForm));
const FitReportView = dynamic(() => loadResults().then((m) => m.FitReportView));
const ExportButtons = dynamic(() => loadResults().then((m) => m.ExportButtons));
const ProfileView = dynamic(() => loadResults().then((m) => m.ProfileView));
const Visualize = dynamic(() => loadResults().then((m) => m.Visualize));

/**
 * The tool: file input, analysis status, requirements, results, and Clear.
 * `intro` (the hero) renders above it and can open the file picker or the
 * sample list through ToolActions.
 */
export function DatasetChecker({ intro }: { intro?: ReactNode }) {
  const worker = useAnalysisWorker();
  const { analyze, query, clear } = worker;
  // Every load shows the loading bar filling to 100% before the results (src/lib/loadingBar.ts).
  const state = useLoadingBar(worker.state);
  const [note, setNote] = useState<string | null>(null);
  const [draft, setDraft] = useState<RequirementsDraft>(EMPTY_DRAFT);
  const [errors, setErrors] = useState<Partial<Record<FieldKey, FieldError>>>({});
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [submitCount, setSubmitCount] = useState(0);
  const [report, setReport] = useState<FitReport | null>(null);
  // The form values that produced the current report, to spot later edits.
  const [reportDraft, setReportDraft] = useState<RequirementsDraft | null>(null);
  // The page-level announcement of a new verdict (the popup closes, so its
  // own status line would go unheard).
  const [announcement, setAnnouncement] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const reportRef = useRef<HTMLDivElement>(null);
  const focusReport = useRef(false);
  const chooseRef = useRef<HTMLButtonElement>(null);
  const samplesRef = useRef<HTMLDetailsElement>(null);
  // Bumped on every new file, sample or Clear, so a slow sample download
  // never replaces something the user chose after it.
  const loadId = useRef(0);
  const [fetchingSample, setFetchingSample] = useState(false);
  const stale = report !== null && JSON.stringify(draft) !== JSON.stringify(reportDraft);

  function checkFit() {
    if (state.status !== "done") return;
    const result = parseRequirements(draft);
    setSubmitCount((n) => n + 1);
    if (!result.ok) {
      setErrors(result.errors);
      setFormMessage(null);
      setReport(null);
      return;
    }
    setErrors({});
    if (!hasRequirements(result.requirements)) {
      setFormMessage(copy.requirements.noRequirements);
      setReport(null);
      return;
    }
    const next = evaluate(state.profile, result.requirements, new Date().toISOString());
    setReport(next);
    setReportDraft(draft);
    setFormMessage(null);
    setAnnouncement(
      copy.report.announcement(copy.report.verdicts[next.verdict], copy.report.summary(countByStatus(next.checks))),
    );
    // Close the popup and take keyboard users to the new report.
    dialogRef.current?.close();
    focusReport.current = true;
  }

  useEffect(() => {
    if (!focusReport.current || !report) return;
    focusReport.current = false;
    const heading = reportRef.current?.querySelector<HTMLElement>("h2");
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    if (reportRef.current) scrollToElement(reportRef.current, "start");
  }, [report]);

  function openRequirements() {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    // Start on the first field rather than the Close button.
    dialog.querySelector<HTMLElement>("form:not([method]) input, form:not([method]) textarea")?.focus();
  }

  function start(file: File, note: string | null) {
    setNote(note);
    setFormMessage(null);
    setAnnouncement("");
    setReport(null);
    // Fetch the results views while the file is analyzed (cached after the first time).
    void loadResults().catch(() => {});
    analyze(file);
  }

  /** Samples are static files from this site; nothing is sent with the request. */
  async function loadSample(sample: Sample) {
    const id = ++loadId.current;
    setFetchingSample(true);
    try {
      const response = await fetch(`/samples/${sample.file}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const blob = await response.blob();
      if (id !== loadId.current) return;
      start(new File([blob], sample.file, { type: sample.mimeType }), null);
    } catch {
      if (id === loadId.current) setNote(copy.samples.failed);
    } finally {
      if (id === loadId.current) setFetchingSample(false);
    }
  }

  function clearAll() {
    loadId.current++;
    setFetchingSample(false);
    setNote(null);
    setDraft(EMPTY_DRAFT);
    setErrors({});
    setFormMessage(null);
    setAnnouncement("");
    setSubmitCount(0);
    setReport(null);
    setReportDraft(null);
    clear();
    // The Clear button disappears; keep keyboard users in the load sheet.
    chooseRef.current?.focus();
  }

  const done = state.status === "done";

  const actions: ToolActions = {
    chooseFile() {
      const button = chooseRef.current;
      if (!button) return;
      // The load panel goes to the top, so the status and form below it are in view.
      const load = document.getElementById("load");
      if (load) scrollToElement(load, "start");
      button.focus({ preventScroll: true });
      button.click();
    },
    showSamples() {
      const root = samplesRef.current;
      if (!root) return;
      root.open = true;
      scrollToElement(root, "center");
      root.querySelector<HTMLButtonElement>("ul button:not(:disabled)")?.focus({ preventScroll: true });
    },
  };

  // One column, in task order: load; the requirements section (its button
  // opens the popup); the fit report and export, once requirements are
  // checked; then the dataset summary and the charts.
  return (
    <ToolActionsContext value={actions}>
      {intro}
      <div className="mt-section flex min-w-0 flex-col gap-5">
        <FileDropZone
          buttonRef={chooseRef}
          onFile={(file, extraFilesIgnored) => {
            loadId.current++;
            setFetchingSample(false);
            start(file, extraFilesIgnored ? copy.errors.multipleFiles : null);
          }}
        >
          <SamplePicker
            ref={samplesRef}
            onPick={loadSample}
            disabled={fetchingSample || state.status === "processing"}
            loaded={state.status === "processing" || done}
          />
          <StatusRegion state={state} note={note} />
          {state.status !== "idle" && (
            <button type="button" onClick={clearAll} className={`${buttonSecondary} self-start`}>
              {copy.clear}
            </button>
          )}
        </FileDropZone>

        {done && (
          <>
            <section aria-labelledby="requirements-heading" className={`${sheet} flex flex-col gap-4 animate-rise`}>
              <h2 id="requirements-heading" className={sheetHeading}>
                {copy.requirements.section.heading}
              </h2>
              <p className="max-w-prose">{copy.requirements.section.body}</p>
              <p className="flex max-w-prose items-start gap-2 text-muted">
                <InfoIcon />
                {copy.requirements.section.notice}
              </p>
              <button type="button" onClick={openRequirements} className={`${buttonPrimary} self-start`}>
                {report ? copy.requirements.edit : copy.requirements.open}
              </button>
            </section>
            <p role="status" className="sr-only">
              {announcement}
            </p>
            <RequirementsForm
              dialogRef={dialogRef}
              columnNames={state.profile.columns.map((c) => c.name)}
              draft={draft}
              onChange={setDraft}
              errors={errors}
              formMessage={formMessage}
              onSubmit={checkFit}
              submitCount={submitCount}
            />
            {report && (
              <>
                {/* Keyed by time, so every Check fit replays the rise. */}
                <div ref={reportRef} key={report.generatedAt} className={`${sheet} scroll-mt-4 animate-rise`}>
                  <FitReportView report={report} stale={stale} />
                </div>
                <ExportButtons profile={state.profile} report={report} />
              </>
            )}
            <div className={`${sheet} min-w-0 animate-rise`}>
              <ProfileView profile={state.profile} />
            </div>
            <div className={`${sheet} min-w-0 animate-rise`}>
              <Visualize profile={state.profile} query={query} />
            </div>
          </>
        )}
      </div>
    </ToolActionsContext>
  );
}

/** The "optional" notice's icon: an i in a circle. */
function InfoIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="mt-0.5 size-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </svg>
  );
}
