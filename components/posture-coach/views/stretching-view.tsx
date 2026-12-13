import { CameraViewport } from "@/components/posture-coach/camera-viewport";
import { useEffect, useState, type RefObject } from "react";
import { ArrowRight, ChevronRight, Clock, ListOrdered, SlidersHorizontal, VideoOff } from "lucide-react";
import type { StretchCoachingResult, StretchDefinition, StretchStep } from "@/lib/types";
import { calculateStretchRecommendations } from "@/lib/stretch-recommendation";
import { getStretchById, isDynamicStretchStep } from "@/lib/stretch-analysis";
import type { Tab } from "@/components/posture-coach/types";
import { getRecommendationPriorityClass } from "@/components/posture-coach/history-utils";
import { StretchStepIcon, StretchStepIconTile } from "@/components/posture-coach/stretch-step-icon";

type StretchingViewProps = {
  activeStretchId: string | null;
  activeStretchStep: StretchStep | null;
  activeStretchStepIndex: number;
  allStretchOptions: StretchDefinition[];
  canvasRef: RefObject<HTMLCanvasElement | null>;
  completedStretchSteps: number[];
  displayedRecommendedStretches: StretchDefinition[];
  hasCurrentSessionPostureData: boolean;
  hasPersonalizedStretchChoices: boolean;
  isLoadingHistory: boolean;
  isRunning: boolean;
  isSelectedStretchComplete: boolean;
  isStretchBeepSupported: boolean;
  isStretchDropdownOpen: boolean;
  isStretchingMode: boolean;
  isStretchTtsSupported: boolean;
  nextStretchStep: StretchStep | null;
  personalizedStretchRecommendations: ReturnType<typeof calculateStretchRecommendations>;
  selectedStretch: StretchDefinition | null;
  showAllStretchOptions: boolean;
  stretchAccuracyScore: number | null;
  stretchAccuracyTone: { border: string; bg: string; text: string };
  stretchBeepEnabled: boolean;
  stretchCoaching: StretchCoachingResult;
  stretchTtsEnabled: boolean;
  stretchTtsVoiceOptions: SpeechSynthesisVoice[];
  stretchTtsVoiceUri: string;
  videoRef: RefObject<HTMLVideoElement | null>;
  onClearSelection: () => void;
  onCloseDropdown: () => void;
  onNavigate: (tab: Tab) => void;
  onNextStep: () => void;
  onOpenSettings: () => void;
  onSelectStep: (stepIndex: number) => void;
  onSelectStretch: (stretchId: string) => void;
  onStart: () => Promise<void>;
  onStop: () => Promise<void>;
  onToggleBeep: (enabled: boolean) => void;
  onToggleDropdown: () => void;
  onToggleShowAll: () => void;
  onToggleTts: (enabled: boolean) => void;
  onVoiceChange: (voiceUri: string) => void;
};

function StretchPreviewCard({ stretch, index, onSelect }: {
  stretch: StretchDefinition;
  index: number;
  onSelect: (stretchId: string) => void;
}) {
  const [previewIndex, setPreviewIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const stepCount = stretch.steps.length;

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;

    const restartTimer = () => {
      window.clearInterval(timer);
      timer = undefined;
      if (reducedMotion.matches) setPreviewIndex(0);
      if (document.hidden || reducedMotion.matches || isHovered || isFocused || stepCount < 2) return;
      timer = window.setInterval(() => {
        setPreviewIndex((current) => (current + 1) % stepCount);
      }, 3000);
    };

    restartTimer();
    document.addEventListener("visibilitychange", restartTimer);
    reducedMotion.addEventListener("change", restartTimer);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", restartTimer);
      reducedMotion.removeEventListener("change", restartTimer);
    };
  }, [isHovered, isFocused, stepCount]);

  return (
    <button
      type="button"
      onClick={() => onSelect(stretch.id)}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setIsHovered(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setIsHovered(false);
      }}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      aria-label={`${stretch.name} 선택하기`}
      className={`flex min-w-0 flex-col border border-gray-200 bg-white p-4 text-left hover:border-[#18755B] focus-visible:border-[#18755B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#18755B] sm:col-span-2 ${
        index === 3 ? "lg:col-start-2" : index === 4 ? "sm:col-start-2 lg:col-start-4" : ""
      }`}
    >
      <h3 className="min-w-0 break-words text-lg font-bold text-gray-900">{stretch.name}</h3>
      <div className="relative h-24 shrink-0 text-[#18755B]" aria-hidden="true">
        {stretch.steps.map((step, stepIndex) => (
          <div
            key={step.id}
            className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-[350ms] ease-in-out motion-reduce:transition-none ${stepIndex === previewIndex ? "opacity-100" : "opacity-0"}`}
          >
            <StretchStepIcon checkType={step.checkType} className="h-20 w-20" />
          </div>
        ))}
      </div>
      <div className="mb-2 flex h-14 flex-col items-center justify-center gap-1" aria-hidden="true">
        <div className="relative h-10 w-full">
          {stretch.steps.map((step, stepIndex) => (
            <p
              key={step.id}
              className={`pointer-events-none absolute inset-0 flex items-center justify-center text-center text-sm font-medium leading-5 text-[#18755B] transition-opacity duration-[350ms] ease-in-out motion-reduce:transition-none ${stepIndex === previewIndex ? "opacity-100" : "opacity-0"}`}
            >
              <span className="line-clamp-2">{step.title}</span>
            </p>
          ))}
        </div>
        <span className="flex shrink-0 items-center gap-1.5">
          {stretch.steps.map((step, stepIndex) => (
            <span
              key={step.id}
              className={`h-1.5 w-1.5 rounded-full transition-colors duration-[350ms] ease-in-out motion-reduce:transition-none ${stepIndex === previewIndex ? "bg-[#18755B]" : "bg-gray-200"}`}
            />
          ))}
        </span>
      </div>
      <div className="mt-auto flex items-center justify-between gap-3">
        <span className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-500">
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
            {stretch.durationSec}초
          </span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <ListOrdered className="h-4 w-4 shrink-0" aria-hidden="true" />
            {stepCount}단계
          </span>
        </span>
        <ArrowRight className="h-5 w-5 shrink-0 text-[#18755B]" aria-hidden="true" />
      </div>
    </button>
  );
}

export function StretchingView(props: StretchingViewProps) {
  const {
    activeStretchId,
    activeStretchStep,
    activeStretchStepIndex,
    allStretchOptions,
    canvasRef,
    completedStretchSteps,
    displayedRecommendedStretches,
    hasCurrentSessionPostureData,
    hasPersonalizedStretchChoices,
    isLoadingHistory,
    isRunning,
    isSelectedStretchComplete,
    isStretchDropdownOpen,
    isStretchingMode,
    nextStretchStep,
    personalizedStretchRecommendations,
    selectedStretch,
    showAllStretchOptions,
    stretchAccuracyScore,
    stretchAccuracyTone,
    stretchCoaching,
    videoRef,
    onClearSelection: handleClearStretchSelection,
    onCloseDropdown,
    onNextStep: handleNextStretchStep,
    onOpenSettings: openStretchSettings,
    onSelectStep,
    onSelectStretch: handleStretchSelection,
    onStart: handleStartStretchingMode,
    onStop: handleStopStretchingMode,
    onToggleDropdown,
    onToggleShowAll,
  } = props;

  const statusLabel = isStretchingMode ? "스트레칭 분석 중" : selectedStretch ? "스트레칭 시작 전" : "대기 중";
  const statusClassName = isStretchingMode
    ? "border-[#70E5C4] bg-[#C4F6E8] text-[#18755B]"
    : selectedStretch
      ? "border-yellow-200 bg-yellow-100 text-yellow-800"
      : "border-gray-200 bg-gray-100 text-gray-600";
  const stepCountText = selectedStretch
    ? `${completedStretchSteps.length} / ${selectedStretch.steps.length} 단계 완료`
    : "선택 전";

  const renderStepCard = (step: StretchStep, index: number, compact = false) => {
    const isCurrent = index === activeStretchStepIndex;
    const isDone = completedStretchSteps.includes(index);
    const iconState = isCurrent ? "active" : isDone ? "completed" : "inactive";

    return (
      <button
        key={step.id}
        type="button"
        onClick={() => onSelectStep(index)}
        className={`w-full border p-3 text-left ${
          isCurrent
            ? "border-[#18755B]/45 bg-[#E7FFF7]"
            : isDone
              ? "border-green-200 bg-green-50"
              : "border-gray-200 bg-white"
        }`}
      >
        <div className="grid grid-cols-[48px_minmax(0,1fr)] gap-x-3 gap-y-2">
          <StretchStepIconTile checkType={step.checkType} state={iconState} />
          <div className="min-w-0 self-center">
            <div className="flex flex-wrap items-center gap-2">
              <p className="break-keep text-base font-bold leading-snug text-gray-900">{step.title}</p>
              {isCurrent && (
                <span className="border border-[#18755B]/15 bg-[#C4F6E8]/55 px-2 py-0.5 text-xs font-bold text-[#18755B]">
                  현재 단계
                </span>
              )}
              {isDone && (
                <span className="border border-green-200 bg-green-100 px-2 py-0.5 text-xs font-bold text-green-700">
                  완료
                </span>
              )}
            </div>
          </div>
          {!compact && <p className="col-start-2 text-sm leading-6 text-gray-600">{step.instruction}</p>}
        </div>
      </button>
    );
  };

  if (!activeStretchId) {
    return (
      <div className="-mt-4 space-y-4">
        {hasCurrentSessionPostureData && (
          <section className="app-surface p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-gray-900">맞춤 스트레칭 추천</h2>
                {personalizedStretchRecommendations.message && (
                  <p className="mt-1 text-sm text-gray-600">{personalizedStretchRecommendations.message}</p>
                )}
              </div>
              {isLoadingHistory && (
                <span className="border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                  추천 계산 중...
                </span>
              )}
            </div>
            {isLoadingHistory ? (
              <div className="border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-bold text-blue-900">
                추천 계산 중...
              </div>
            ) : personalizedStretchRecommendations.recommendations.length > 0 ? (
              <div className="grid gap-3 lg:grid-cols-3">
                {personalizedStretchRecommendations.recommendations.slice(0, 3).map((recommendation) => {
                  const stretch = getStretchById(recommendation.stretchId);
                  if (!stretch) return null;

                  return (
                    <button
                      key={recommendation.stretchId}
                      type="button"
                      onClick={() => handleStretchSelection(recommendation.stretchId)}
                      className="group flex h-full flex-col border border-gray-200 bg-white p-4 text-left"
                    >
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-bold text-gray-900">{stretch.name}</h3>
                        </div>
                        <span
                          className={`shrink-0 border px-2.5 py-1 text-xs font-bold ${getRecommendationPriorityClass(
                            recommendation.priorityLabel,
                          )}`}
                        >
                          우선순위: {recommendation.priorityLabel}
                        </span>
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-gray-800">추천 이유:</p>
                        <ul className="mt-1 space-y-1 text-sm leading-6 text-gray-600">
                          {recommendation.reasons.slice(0, 2).map((reason) => (
                            <li key={reason}>- {reason}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="mt-4 flex items-center justify-between border border-[#18755B]/25 bg-white px-3 py-2 text-sm font-bold text-[#18755B]">
                        <span>이 스트레칭 선택하기</span>
                        <ChevronRight className="h-4 w-4 shrink-0" />
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="border border-gray-100 bg-[rgba(196,246,232,0.28)] px-4 py-3 text-sm font-bold text-gray-700">
                맞춤 추천을 찾지 못했습니다. 아래 목록에서 스트레칭을 직접 선택할 수 있습니다.
              </div>
            )}
            <div className="mt-4 border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={onToggleShowAll}
                className="inline-flex min-h-10 items-center justify-center gap-2 border border-blue-200 bg-white px-4 py-2 text-sm font-bold text-blue-700"
              >
                {showAllStretchOptions ? "다른 스트레칭 목록 닫기" : "다른 스트레칭 선택하기"}
                <ChevronRight className="h-4 w-4" />
              </button>
              {(showAllStretchOptions || personalizedStretchRecommendations.recommendations.length === 0) && !isLoadingHistory && (
                <div className="mt-3 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {allStretchOptions.map((stretch) => (
                    <button
                      key={stretch.id}
                      type="button"
                      onClick={() => handleStretchSelection(stretch.id)}
                      className="group flex h-full flex-col border border-gray-200 bg-gray-50 p-4 text-left"
                    >
                      <div className="mb-2 flex items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                            <h3 className="font-bold text-gray-900">{stretch.name}</h3>
                            <span className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                                <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                                {stretch.durationSec}초
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                                <ListOrdered className="h-4 w-4 shrink-0" aria-hidden="true" />
                                {stretch.steps.length}단계
                              </span>
                            </span>
                          </div>
                        </div>
                        <ChevronRight className="h-5 w-5 shrink-0 text-gray-400" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {!hasCurrentSessionPostureData && (
          <section className="app-surface p-5">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-gray-900">스트레칭 선택</h2>
            </div>
            <div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                {allStretchOptions.map((stretch, index) => (
                  <StretchPreviewCard key={stretch.id} stretch={stretch} index={index} onSelect={handleStretchSelection} />
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="-mt-4 space-y-4">
      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(380px,0.9fr)]">
        <section className="app-surface flex h-full flex-col p-4">
          <div className="mb-2 flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-bold text-gray-900">스트레칭 분석</h2>
                <button
                  type="button"
                  onClick={openStretchSettings}
                  className="flex h-8 items-center justify-center gap-1.5 border border-[rgba(18,100,76,0.24)] bg-white px-2.5 text-sm font-bold text-[#18755B]"
                  aria-label="스트레칭 설정 열기"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  <span>설정</span>
                </button>
              </div>
            </div>
            <span className={`inline-flex min-h-9 items-center justify-center gap-2 border px-3 py-1 text-sm font-bold ${statusClassName}`}>
              <span className="app-status-dot" />
              {statusLabel}
            </span>
          </div>

          <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-gray-200 py-2 text-sm">
            <span className="inline-flex items-center gap-2 font-bold text-blue-700">
              <span className="app-status-dot" />
              {selectedStretch?.name ?? "스트레칭을 선택하세요"}
            </span>
            <span className="font-bold text-gray-700">{stepCountText}</span>
          </div>

          <CameraViewport videoRef={videoRef} canvasRef={canvasRef}>
            {!isRunning && (
              <div className="app-camera-standby hidden sm:absolute sm:inset-0 sm:block sm:p-4">
                <div aria-hidden="true">
                  <span className="app-camera-standby-corner left-4 top-4 border-l border-t" />
                  <span className="app-camera-standby-corner right-4 top-4 border-r border-t" />
                  <span className="app-camera-standby-corner bottom-4 left-4 border-b border-l" />
                  <span className="app-camera-standby-corner bottom-4 right-4 border-b border-r" />
                </div>
                <div className="absolute left-5 top-5 inline-flex items-center gap-2 border border-[#70E5C4]/45 bg-[#001A12]/72 px-3 py-1.5 text-sm font-bold text-[#D6F3EB]">
                  <VideoOff className="h-4 w-4" />
                  <span>스트레칭 분석 대기</span>
                </div>
                <p className="absolute bottom-5 left-1/2 w-[calc(100%-2.5rem)] max-w-sm -translate-x-1/2 text-center text-sm font-medium leading-6 text-[#D6F3EB]/82">
                  스트레칭 분석 시작을 누르면 카메라가 켜집니다.
                </p>
              </div>
            )}
            {selectedStretch && activeStretchStep && (
              <div className="absolute right-4 top-4 hidden max-w-[75%] sm:flex flex-wrap justify-end gap-1.5">
                <span className="border border-[#70E5C4]/40 bg-[#18755B]/90 px-2.5 py-1 text-xs font-bold text-white">
                  {activeStretchStepIndex + 1} / {selectedStretch.steps.length} 단계
                </span>
                <span className="border border-yellow-200/70 bg-yellow-300/90 px-2.5 py-1 text-xs font-bold text-blue-950">
                  {isDynamicStretchStep(activeStretchStep)
                    ? `반복: ${stretchCoaching.repeatCount ?? 0} / ${stretchCoaching.targetRepeats ?? 3}`
                    : `유지 시간: ${stretchCoaching.holdSeconds ?? 0} / 5초`}
                </span>
              </div>
            )}
          </CameraViewport>
          {!isRunning && <p className="mt-2 text-sm text-gray-600 sm:hidden">스트레칭 분석 시작을 누르면 카메라가 켜집니다.</p>}
          {selectedStretch && activeStretchStep && (
            <div className="mt-2 flex flex-wrap gap-1.5 sm:hidden">
                <span className="border border-[#70E5C4]/40 bg-[#18755B]/90 px-2.5 py-1 text-xs font-bold text-white">
                  {activeStretchStepIndex + 1} / {selectedStretch.steps.length} 단계
                </span>
                <span className="border border-yellow-200/70 bg-yellow-300/90 px-2.5 py-1 text-xs font-bold text-blue-950">
                  {isDynamicStretchStep(activeStretchStep)
                    ? `반복: ${stretchCoaching.repeatCount ?? 0} / ${stretchCoaching.targetRepeats ?? 3}`
                    : `유지 시간: ${stretchCoaching.holdSeconds ?? 0} / 5초`}
                </span>
              </div>
            )}

          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => (isStretchingMode ? void handleStopStretchingMode() : void handleStartStretchingMode())}
              disabled={!activeStretchId || isSelectedStretchComplete}
              className={`min-h-11 flex-1 px-6 py-2.5 font-bold text-white disabled:cursor-not-allowed ${
                !activeStretchId || isSelectedStretchComplete ? "bg-gray-400" : isStretchingMode ? "bg-red-600" : "bg-blue-600"
              }`}
            >
              {!activeStretchId ? "스트레칭을 선택해주세요" : isStretchingMode ? "스트레칭 중지" : "스트레칭 분석 시작"}
            </button>
            
          </div>
        </section>

        <div className="flex h-full flex-col gap-2">
          <section className="app-surface flex-none p-4">
            {selectedStretch ? (
              <>
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{selectedStretch.name}</h3>
                    <p className="mt-1 text-sm text-gray-600">{stepCountText}</p>
                  </div>
                  <button type="button" onClick={handleClearStretchSelection} className="shrink-0 text-sm font-bold text-gray-400">
                    변경
                  </button>
                </div>

                {isStretchingMode && activeStretchStep ? (
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <StretchStepIconTile
                        checkType={activeStretchStep.checkType}
                        state="active"
                        size="large"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-bold text-[#18755B]">{activeStretchStep.title}</p>
                          <span className="border border-[#18755B]/20 bg-[#E7FFF7] px-2 py-0.5 text-xs font-bold text-[#18755B]">
                            {activeStretchStepIndex + 1} / {selectedStretch.steps.length} 단계
                          </span>
                        </div>
                        <p className="mt-1 text-sm leading-6 text-gray-700">{activeStretchStep.instruction}</p>
                      </div>
                    </div>

                    <div className="grid gap-2">
                      <div className={`border px-3 py-2 ${stretchAccuracyTone.border} ${stretchAccuracyTone.bg}`}>
                        <div className="flex items-baseline justify-between gap-3">
                          <span className={`text-xs font-bold ${stretchAccuracyTone.text}`}>동작 정확도</span>
                          <strong className={`text-2xl leading-none ${stretchAccuracyTone.text}`}>
                            {stretchAccuracyScore ?? "--"}%
                          </strong>
                        </div>
                      </div>
                      <div className="border border-[#18755B]/15 bg-white px-3 py-2">
                        <p className="text-xs font-bold text-[#18755B]">실시간 피드백</p>
                        <p className="mt-1 text-sm font-bold leading-6 text-gray-900">{stretchCoaching.coachingMessage}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-2">
                    {selectedStretch.steps.map((step, index) => renderStepCard(step, index))}
                  </div>
                )}
              </>
            ) : hasPersonalizedStretchChoices ? (
              <div>
                <p className="text-sm font-bold text-gray-900">맞춤 추천에서 선택하세요</p>
                <p className="mt-1 text-sm leading-6 text-gray-600">
                  위 맞춤 추천 카드에서 스트레칭을 선택하면 단계별 분석을 시작할 수 있습니다.
                </p>
              </div>
            ) : (
              <div>
                <label htmlFor="stretch-select" className="block text-sm font-bold text-gray-900">
                  스트레칭 선택
                </label>
                <p className="mt-1 text-sm leading-6 text-gray-600">
                  맞춤 추천이 없을 때는 목록에서 바로 선택해 분석을 시작할 수 있습니다.
                </p>
                <div className="relative mt-4">
                  <button
                    id="stretch-select"
                    type="button"
                    onClick={onToggleDropdown}
                    className="flex min-h-11 w-full items-center justify-between gap-3 border border-[#18755B]/30 bg-white px-3 py-2 text-left text-sm font-bold text-gray-900 focus:border-[#18755B] focus:outline-none"
                    aria-haspopup="listbox"
                    aria-expanded={isStretchDropdownOpen}
                  >
                    <span>스트레칭을 선택하세요</span>
                    <ChevronRight className={`h-5 w-5 shrink-0 text-[#18755B] ${isStretchDropdownOpen ? "rotate-90" : ""}`} />
                  </button>
                  {isStretchDropdownOpen && (
                    <div className="absolute z-20 mt-2 max-h-72 w-full overflow-auto border border-[#18755B]/25 bg-white" role="listbox">
                      {displayedRecommendedStretches.map((stretch) => (
                        <button
                          key={stretch.id}
                          type="button"
                          onClick={() => {
                            handleStretchSelection(stretch.id);
                            onCloseDropdown();
                          }}
                          className="flex w-full items-start justify-between gap-3 border-b border-gray-100 px-3 py-3 text-left last:border-b-0"
                          role="option"
                          aria-selected={activeStretchId === stretch.id}
                        >
                          <span className="min-w-0">
                            <span className="block text-sm font-bold text-gray-900">{stretch.name}</span>
                            <span className="mt-1 block text-xs text-gray-500">
                              {stretch.targetBodyPart} · {stretch.durationSec}초 · {stretch.steps.length}단계
                            </span>
                          </span>
                          <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-[#18755B]" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </section>

          {isStretchingMode && selectedStretch && (
            <section className="app-surface flex min-h-[170px] flex-1 flex-col p-4">
              <h3 className="mb-2 text-lg font-bold text-gray-900">{nextStretchStep ? "다음 단계" : "마무리"}</h3>
              {nextStretchStep ? (
                <button
                  type="button"
                  onClick={handleNextStretchStep}
                  className="flex w-full flex-1 flex-col border border-gray-200 bg-white p-3 text-left"
                >
                  <div className="flex items-start gap-3">
                    <StretchStepIconTile
                      checkType={nextStretchStep.checkType}
                      state="inactive"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-gray-900">{nextStretchStep.title}</p>
                      <p className="mt-1 line-clamp-2 text-sm leading-5 text-gray-600">{nextStretchStep.instruction}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-2 text-sm font-bold text-[#18755B]">
                    <span>다음 단계로 넘어가기</span>
                    <ChevronRight className="h-4 w-4 shrink-0" />
                  </div>
                </button>
              ) : (
                <div className="flex flex-1 flex-col justify-between gap-3 border border-[#18755B]/15 bg-[#E7FFF7]/45 p-3">
                  <div>
                    <p className="text-sm font-bold text-[#18755B]">마지막 단계입니다. 현재 안내에 맞춰 마무리하세요.</p>
                    <p className="mt-2 text-sm leading-5 text-gray-600">완료하면 결과 창에서 다음 행동을 선택할 수 있습니다.</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleNextStretchStep}
                    className="min-h-10 w-full bg-[#18755B] px-4 py-2 text-sm font-bold text-white"
                  >
                    스트레칭 끝내기
                  </button>
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
