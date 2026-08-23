'use client';

import React, { useState } from 'react';
import { ActionPlanStep, AssessmentData } from '@/lib/types';
import { DEFAULT_ACTION_PLAN, calculatePathwayScores } from '@/lib/data';
import { Navbar } from '@/components/Navbar';
import { PaywallModal } from '@/components/PaywallModal';
import { WelcomeScreen } from '@/components/WelcomeScreen';
import { AssessmentScreen } from '@/components/AssessmentScreen';
import { PathwayResultsScreen } from '@/components/PathwayResultsScreen';
import { LocalEmployersScreen } from '@/components/LocalEmployersScreen';
import { ApplicationSupportScreen } from '@/components/ApplicationSupportScreen';
import { ReportScreen } from '@/components/ReportScreen';

export default function Home() {
  // Screen state
  const [currentScreen, setCurrentScreen] = useState<
    'welcome' | 'assessment' | 'pathways' | 'employers' | 'support' | 'report'
  >('welcome');

  // Assessment form state
  const [assessmentData, setAssessmentData] = useState<AssessmentData>({
    skills: ['admin', 'customer_service'],
    education: 'overseas_degree',
    englishComfort: 'okay',
    hoursAvailable: 'school_hours',
    maxTravelDistance: '3_miles',
    ukWorkExperience: false,
    confidenceLevel: 'medium',
  });

  const [hasCompletedAssessment, setHasCompletedAssessment] = useState<boolean>(true);

  // Soft paywall unlocked state
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [showPaywallModal, setShowPaywallModal] = useState<boolean>(false);
  const [targetScreenAfterUnlock, setTargetScreenAfterUnlock] = useState<
    'employers' | 'support' | null
  >(null);

  // Selected pathway & employer state
  const [selectedPathwayId, setSelectedPathwayId] = useState<string>('school_support');
  const [selectedEmployerName, setSelectedEmployerName] = useState<string>('');

  // 7-day action plan checklist state
  const [actionPlanState, setActionPlanState] = useState<ActionPlanStep[]>(DEFAULT_ACTION_PLAN);

  // Handle assessment completion
  const handleAssessmentComplete = (data: AssessmentData) => {
    setAssessmentData(data);
    setHasCompletedAssessment(true);
    const scores = calculatePathwayScores(data);
    if (scores.length > 0) {
      setSelectedPathwayId(scores[0].pathwayId);
    }
    setCurrentScreen('pathways');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Screen navigation handler with paywall check
  const handleNavigateScreen = (
    screen: 'welcome' | 'assessment' | 'pathways' | 'employers' | 'support' | 'report'
  ) => {
    if ((screen === 'employers' || screen === 'support') && !isUnlocked) {
      setTargetScreenAfterUnlock(screen);
      setShowPaywallModal(true);
      return;
    }
    setCurrentScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Soft paywall unlock action
  const handleUnlockDemo = () => {
    setIsUnlocked(true);
    setShowPaywallModal(false);
    if (targetScreenAfterUnlock) {
      setCurrentScreen(targetScreenAfterUnlock);
      setTargetScreenAfterUnlock(null);
    } else {
      setCurrentScreen('employers');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Pathway selection handler
  const handleSelectPathway = (pathwayId: string) => {
    setSelectedPathwayId(pathwayId);
    if (!isUnlocked) {
      setTargetScreenAfterUnlock('employers');
      setShowPaywallModal(true);
    } else {
      setCurrentScreen('employers');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Employer selection for outreach
  const handleSelectEmployerForOutreach = (employerName: string) => {
    setSelectedEmployerName(employerName);
    if (!isUnlocked) {
      setTargetScreenAfterUnlock('support');
      setShowPaywallModal(true);
    } else {
      setCurrentScreen('support');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Reset assessment
  const handleResetAssessment = () => {
    setHasCompletedAssessment(false);
    setCurrentScreen('assessment');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Action plan item check toggle
  const handleToggleActionStep = (stepId: string) => {
    setActionPlanState((prev) =>
      prev.map((step) => (step.id === stepId ? { ...step, completed: !step.completed } : step))
    );
  };

  return (
    <div className="min-h-screen bg-[#FFF9FA] flex flex-col font-sans text-[#331828] selection:bg-[#C0486E] selection:text-white">
      {/* Persistent Navbar */}
      <Navbar
        currentScreen={currentScreen}
        setCurrentScreen={handleNavigateScreen}
        isUnlocked={isUnlocked}
        hasAssessment={hasCompletedAssessment}
        onResetAssessment={handleResetAssessment}
      />

      {/* Main Content Body */}
      <main className="flex-1 pb-16">
        {currentScreen === 'welcome' && (
          <WelcomeScreen
            onStartAssessment={() => {
              setCurrentScreen('assessment');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onNavigateScreen={handleNavigateScreen}
            onSelectPathway={handleSelectPathway}
          />
        )}

        {currentScreen === 'assessment' && (
          <AssessmentScreen
            initialData={assessmentData}
            onComplete={handleAssessmentComplete}
          />
        )}

        {currentScreen === 'pathways' && (
          <PathwayResultsScreen
            assessmentData={assessmentData}
            onSelectPathway={handleSelectPathway}
          />
        )}

        {currentScreen === 'employers' && (
          <LocalEmployersScreen
            selectedPathwayId={selectedPathwayId}
            onSelectPathwayId={(id) => setSelectedPathwayId(id)}
            onSelectEmployerForOutreach={handleSelectEmployerForOutreach}
          />
        )}

        {currentScreen === 'support' && (
          <ApplicationSupportScreen
            selectedPathwayId={selectedPathwayId}
            selectedEmployerName={selectedEmployerName}
            actionPlanState={actionPlanState}
            onToggleActionStep={handleToggleActionStep}
          />
        )}

        {currentScreen === 'report' && (
          <ReportScreen
            assessmentData={assessmentData}
            selectedPathwayId={selectedPathwayId}
            actionPlanState={actionPlanState}
          />
        )}
      </main>

      {/* Soft Paywall Modal */}
      <PaywallModal
        isOpen={showPaywallModal}
        onUnlock={handleUnlockDemo}
      />

      {/* Footer */}
      <footer className="bg-[#2B1624] text-rose-200/80 py-8 px-4 text-xs text-center border-t border-rose-950/40 print:hidden">
        <div className="max-w-4xl mx-auto space-y-2">
          <p className="text-rose-100 font-semibold">
            WorkCircle Women UK • South London & Croydon Local Employment Network
          </p>
          <p className="text-[11px] text-rose-300/70">
            Designed for high accessibility, transparent employer trust scoring, and plain English job fitting.
          </p>
        </div>
      </footer>
    </div>
  );
}
