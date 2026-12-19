import React, { useState, useMemo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Modal,
} from 'react-native';
import {
  Rocket,
  HeartPulse,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  Eye,
  EyeOff,
  Zap,
  Activity,
} from 'lucide-react-native';
import { COLORS, MONO_FONT, SHARED_STYLES } from '../../src/constants/theme';
import {
  STARTOPIA_TOOLS,
  STARTOPIA_MISSIONS,
  SURGERY_TOOLS,
  SURGERY_MALADIES,
} from '../../src/constants/gtData';
import {
  StartopiaMission,
  StartopiaTool,
  PatientVitals,
} from '../../src/types';
import {
  StartopiaEncounterMonitor,
  StartopiaToolIcon,
  SurgeryMedicalMonitor,
  SurgeryToolIcon,
} from '../../src/components/SimVisuals';

function rollDropPercentage(): number {
  return Math.random() * 100;
}

type SimSubTool = 'startopia' | 'surgery';
type StartopiaMode = 'ACADEMY' | 'SOLVER';

export default function SimScreen() {
  const [activeSubTool, setActiveSubTool] = useState<SimSubTool>('startopia');

  // ==========================================
  // 1. STARTOPIA SIMULATOR STATE
  // ==========================================
  const [startopiaMode, setStartopiaMode] = useState<StartopiaMode>('ACADEMY');
  const [isBlindPractice, setIsBlindPractice] = useState<boolean>(false);
  const [selectedMissionId, setSelectedMissionId] = useState<string>('set_course');
  const [hull, setHull] = useState<number>(100);
  const [crew, setCrew] = useState<number>(100);
  const [reputation, setReputation] = useState<number>(100);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isEncounterHazard, setIsEncounterHazard] = useState<boolean>(false);
  const [missionComplete, setMissionComplete] = useState<boolean>(false);
  const [missionFailed, setMissionFailed] = useState<boolean>(false);
  const [telemetryLogs, setTelemetryLogs] = useState<string[]>([
    'Starship bridge online. Sensor array calibrated.',
  ]);

  const activeMission: StartopiaMission = useMemo(() => {
    return (
      STARTOPIA_MISSIONS.find((m) => m.id === selectedMissionId) ||
      STARTOPIA_MISSIONS[0]
    );
  }, [selectedMissionId]);

  const expectedToolId = useMemo(() => {
    if (stepIndex < activeMission.toolSequence.length) {
      return activeMission.toolSequence[stepIndex];
    }
    return null;
  }, [activeMission, stepIndex]);

  const handleExecuteStartopiaTool = (tool: StartopiaTool) => {
    if (missionComplete || missionFailed) return;

    // Check if player used emergency recovery tool
    if (tool.id === 'galactibolt' && tool.id !== expectedToolId) {
      setHull((h) => Math.min(100, h + 25));
      setTelemetryLogs((prev) => [
        '[REPAIR] Galactibolt (BLT) re-routed circuit breakers. Hull restored +25%.',
        ...prev.slice(0, 4),
      ]);
      return;
    }
    if (tool.id === 'meds' && tool.id !== expectedToolId) {
      setCrew((c) => Math.min(100, c + 25));
      setTelemetryLogs((prev) => [
        '[MEDICAL] Space Meds (MED) deployed stasis injector. Crew restored +25%.',
        ...prev.slice(0, 4),
      ]);
      return;
    }
    if (tool.id === 'supplies' && tool.id !== expectedToolId) {
      setReputation((r) => Math.min(100, r + 20));
      setTelemetryLogs((prev) => [
        '[LOGISTICS] Star Supplies (SUP) distributed rations & morale boosts +20%.',
        ...prev.slice(0, 4),
      ]);
      return;
    }

    // Normal Step Validation
    if (tool.id === expectedToolId) {
      setIsEncounterHazard(false);
      const nextStep = stepIndex + 1;
      setStepIndex(nextStep);

      if (nextStep >= activeMission.toolSequence.length) {
        setMissionComplete(true);
        setReputation((r) => Math.min(100, r + 25));
        setTelemetryLogs((prev) => [
          `[VICTORY] Mission "${activeMission.name}" accomplished! Reward: ${activeMission.rewardTier}`,
          `Step ${nextStep}: Deployed ${tool.name} (${tool.code}) successfully.`,
          ...prev.slice(0, 4),
        ]);
      } else {
        setTelemetryLogs((prev) => [
          `Step ${nextStep}: Deployed ${tool.name} (${tool.code}). Target response confirmed.`,
          ...prev.slice(0, 4),
        ]);
      }
    } else {
      // Wrong tool penalty
      setIsEncounterHazard(true);
      const newHull = Math.max(0, hull - 25);
      const newCrew = Math.max(0, crew - 20);
      const newRep = Math.max(0, reputation - 15);
      setHull(newHull);
      setCrew(newCrew);
      setReputation(newRep);

      if (newHull === 0 || newCrew === 0) {
        setMissionFailed(true);
        setTelemetryLogs((prev) => [
          `[CRITICAL FAILURE] Ship destroyed or crew incapacitated! Mission aborted.`,
          `Hazard triggered: ${tool.name} caused severe backfire!`,
          ...prev.slice(0, 4),
        ]);
      } else {
        setTelemetryLogs((prev) => [
          `[HAZARD] Invalid tool! ${tool.name} (${tool.code}) failed vs ${activeMission.hazards} (-25% Hull)`,
          `TIP: Use Galactibolt (BLT) or Space Meds (MED) to recover vitals!`,
          ...prev.slice(0, 4),
        ]);
      }
    }
  };

  const handleResetStartopia = () => {
    setHull(100);
    setCrew(100);
    setReputation(100);
    setStepIndex(0);
    setIsEncounterHazard(false);
    setMissionComplete(false);
    setMissionFailed(false);
    setTelemetryLogs(['Bridge reset. Ready for next mission sector.']);
  };

  // Helper for segmented bar
  const renderSegmentedBar = (value: number) => {
    const totalBlocks = 10;
    const filled = Math.round((value / 100) * totalBlocks);
    const empty = totalBlocks - filled;
    return `[${'■'.repeat(filled)}${'□'.repeat(empty)}] ${value}%`;
  };

  // ==========================================
  // 2. SURGERY SIMULATOR & STATE MACHINE
  // ==========================================
  const [selectedMaladyId, setSelectedMaladyId] = useState<string>('broken_everything');
  const [vitals, setVitals] = useState<PatientVitals>({
    temp: 98.6,
    pulse: 'Normal',
    pulseNumeric: 85,
    incisions: 0,
    targetIncisions: 1,
    organFixed: true,
    diagnosed: true,
    bleeding: 0,
    shatteredBones: 2,
    brokenBones: 3,
    patientStatus: 'Awake',
    anestheticTurnsLeft: 0,
    sanitation: 'Clean',
    isHardToSee: false,
    labKitDone: true,
    ultrasoundDone: false,
    hasHeartStopped: false,
    cardiacTurnsLeft: 2,
    fixIt: true,
    antibioticsCount: 0,
  });
  const [turnCounter, setTurnCounter] = useState<number>(1);
  const [surgeryLogs, setSurgeryLogs] = useState<string[]>([
    'Patient admitted to OR. Prepare surgical tray.',
  ]);
  const [surgeryComplete, setSurgeryComplete] = useState<boolean>(false);
  const [surgeryFailed, setSurgeryFailed] = useState<boolean>(false);
  const [failureReason, setFailureReason] = useState<string>('');
  const [surgeryDrops, setSurgeryDrops] = useState<{
    caduceus: string;
    bonus: string;
    rating: string;
  } | null>(null);

  const activeMalady = useMemo(() => {
    return SURGERY_MALADIES.find((m) => m.id === selectedMaladyId) || SURGERY_MALADIES[0];
  }, [selectedMaladyId]);

  const triggerMalpractice = (reason: string, logMsg?: string) => {
    setSurgeryFailed(true);
    setFailureReason(reason);
    setSurgeryLogs((prev) => [
      `[MALPRACTICE] ${reason}`,
      ...(logMsg ? [logMsg] : []),
      ...prev.slice(0, 4),
    ]);
  };

  // Dynamic Smart Solver Assistant Logic
  const smartAssistantAdvice = useMemo(() => {
    if (vitals.hasHeartStopped || vitals.pulseNumeric <= 0) {
      return {
        tool: 'Defibrillator',
        reason: 'PATIENT IN CARDIAC ARREST! Shock immediately to restore heart rhythm.',
      };
    }
    if (vitals.isHardToSee || vitals.bleeding >= 3) {
      return {
        tool: 'Sponge',
        reason: 'It is becoming hard to see! Absorb blood pool before performing any incision work.',
      };
    }
    if (vitals.bleeding > 0 && vitals.incisions > 0) {
      return {
        tool: 'Clamp',
        reason: 'Arterial bleeding detected on incision site. Clamp to stop continuous blood loss.',
      };
    }
    if (vitals.pulseNumeric < 40) {
      return {
        tool: 'Transfusion',
        reason: 'Pulse is dangerously low! Infuse blood transfusion to prevent cardiac collapse.',
      };
    }
    if (vitals.patientStatus === 'Awake') {
      return {
        tool: 'Anesthetic',
        reason: 'Patient is awake! Cutting or fixing an awake patient causes instant malpractice!',
      };
    }
    if (vitals.sanitation === 'Unsanitary') {
      return {
        tool: 'Antiseptic',
        reason: 'Operating field is contaminated. Disinfect incision site to prevent septic fever spikes.',
      };
    }
    if (!vitals.diagnosed || !vitals.ultrasoundDone) {
      return {
        tool: 'Ultrasound',
        reason: 'Use Ultrasound to identify the malady and locate internal bone alignment & organs.',
      };
    }
    if (!vitals.labKitDone && activeMalady.id === 'chaos_infection') {
      return {
        tool: 'Lab Kit',
        reason: 'Chaos infection detected! Analyze pathology in Lab Kit so Antibiotics work at full strength.',
      };
    }
    if (vitals.temp >= 100.6) {
      return {
        tool: 'Antibiotics',
        reason: 'Patient has high fever! Administer antibiotics to suppress bacterial progression.',
      };
    }
    if (!vitals.organFixed && vitals.incisions < vitals.targetIncisions) {
      return {
        tool: 'Scalpel',
        reason: `Make surgical cuts (Depth ${vitals.incisions} / ${vitals.targetIncisions}) to access affected organ.`,
      };
    }
    if (!vitals.organFixed && vitals.incisions >= vitals.targetIncisions) {
      return {
        tool: 'Fix It!',
        reason: `Target depth reached! Press [ Fix It! ] to repair internal condition before stitching.`,
      };
    }
    if (vitals.shatteredBones > 0 && vitals.incisions >= 1) {
      return {
        tool: 'Pins',
        reason: 'Insert titanium Surgical Pins through incisions to convert Shattered bones into Broken bones.',
      };
    }
    if (vitals.shatteredBones > 0 && vitals.incisions === 0) {
      return {
        tool: 'Scalpel',
        reason: 'Make incision to access shattered bones for pinning.',
      };
    }
    if (vitals.organFixed && vitals.shatteredBones === 0 && vitals.incisions > 0) {
      return {
        tool: 'Stitches',
        reason: 'Internal repairs complete. Close open incisions before applying exterior splints.',
      };
    }
    if (vitals.brokenBones > 0 && vitals.incisions === 0) {
      return {
        tool: 'Splint',
        reason: 'Apply exterior orthopedic Splints to immobilize and heal remaining Broken bones.',
      };
    }
    if (vitals.incisions > 0) {
      return {
        tool: 'Stitches',
        reason: 'Close remaining open incisions.',
      };
    }
    if (vitals.bleeding > 0) {
      return {
        tool: 'Sponge',
        reason: 'Clean remaining blood to stabilize patient.',
      };
    }
    return {
      tool: 'Antibiotics',
      reason: 'Stabilize remaining body temperature below 100.6°F.',
    };
  }, [vitals, activeMalady]);

  // Turn Progression Effect & Win/Fail Condition Engine
  const advanceTurn = (newVitals: PatientVitals, actionMsg: string) => {
    // 1. Consciousness Countdown
    let nextTurns = newVitals.anestheticTurnsLeft > 0 ? newVitals.anestheticTurnsLeft - 1 : 0;
    let nextStatus = newVitals.patientStatus;

    if (nextTurns === 1) {
      nextStatus = 'Coming to';
    } else if (nextTurns === 0 && newVitals.patientStatus !== 'Awake') {
      nextStatus = 'Awake';
    }

    // 2. Bleeding & Pulse Dynamics
    let nextPulseNum = newVitals.pulseNumeric;
    if (newVitals.bleeding > 0) {
      nextPulseNum = Math.max(0, nextPulseNum - (newVitals.bleeding * 8));
    }

    let nextPulse: PatientVitals['pulse'] = 'Normal';
    let nextHeartStopped = newVitals.hasHeartStopped;
    let nextCardiacTurns = newVitals.cardiacTurnsLeft;

    if (nextPulseNum <= 0) {
      nextPulse = 'Stopped';
      nextHeartStopped = true;
    } else if (nextPulseNum < 40) {
      nextPulse = 'Extremely Slow';
    } else if (nextPulseNum < 80) {
      nextPulse = 'Slow';
    } else {
      nextPulse = 'Normal';
    }

    // 3. Cardiac Arrest Countdown
    if (nextHeartStopped) {
      nextCardiacTurns = nextCardiacTurns - 1;
      if (nextCardiacTurns <= 0) {
        setVitals({
          ...newVitals,
          pulseNumeric: 0,
          pulse: 'Stopped',
          hasHeartStopped: true,
          cardiacTurnsLeft: 0,
          patientStatus: nextStatus,
        });
        triggerMalpractice('HEART STOPPED was not shocked with Defibrillator in time! Patient flatlined.');
        return;
      }
    } else {
      nextCardiacTurns = 2;
    }

    // 4. Blood Pool Visibility Warning
    let nextHardToSee = newVitals.isHardToSee;
    if (newVitals.bleeding >= 2) {
      nextHardToSee = true;
    }

    // 5. Temperature Drift
    let nextTemp = newVitals.temp;
    if (newVitals.sanitation === 'Unsanitary') {
      nextTemp = +(nextTemp + 0.5).toFixed(1);
    }
    if (activeMalady.id === 'chaos_infection') {
      nextTemp = +(nextTemp + 0.6).toFixed(1);
    } else if (activeMalady.id === 'lupus') {
      nextTemp = +(nextTemp + 0.3).toFixed(1);
    }

    // Temperature Failure Check: temp >= 111.0°F
    if (nextTemp >= 111.0) {
      setVitals({
        ...newVitals,
        temp: nextTemp,
        pulseNumeric: 0,
        pulse: 'Stopped',
        hasHeartStopped: true,
        patientStatus: nextStatus,
      });
      triggerMalpractice(`Patient body temperature reached ${nextTemp}°F! Patient suffered fatal hyperthermic failure.`);
      return;
    }

    // Bled Out Failure Check
    if (nextPulseNum <= 0 && nextHeartStopped && nextCardiacTurns <= 0) {
      triggerMalpractice('Patient bled out without timely Transfusion! Pulse reached 0.');
      return;
    }

    const updated: PatientVitals = {
      ...newVitals,
      anestheticTurnsLeft: nextTurns,
      patientStatus: nextStatus,
      isHardToSee: nextHardToSee,
      temp: nextTemp,
      pulse: nextPulse,
      pulseNumeric: nextPulseNum,
      hasHeartStopped: nextHeartStopped,
      cardiacTurnsLeft: nextCardiacTurns,
    };

    setVitals(updated);
    setTurnCounter((t) => t + 1);

    // 6. Strict 6-Point Completion Check:
    // 1. organFixed === true
    // 2. incisions === 0 (all cuts closed with Stitches)
    // 3. brokenBones === 0 && shatteredBones === 0
    // 4. bleeding === 0 (no active bleeding)
    // 5. temp <= 100.6 (fever stabilized)
    // 6. heartStopped === false && pulse > 0
    const isSuccess =
      updated.organFixed === true &&
      updated.incisions === 0 &&
      updated.brokenBones === 0 &&
      updated.shatteredBones === 0 &&
      updated.bleeding === 0 &&
      updated.temp <= 100.6 &&
      !updated.hasHeartStopped &&
      updated.pulseNumeric > 0;

    if (isSuccess) {
      const roll = rollDropPercentage();
      let bonusDrop = 'Surgical Sponge / Scalpel (Refund)';
      if (roll < 0.2) {
        bonusDrop = 'Thingamabob (0.2% Jackpot Roll!)';
      } else if (roll < 1.7) {
        bonusDrop = 'Medical Scarf (1.5% Rare Drop)';
      }

      const rating = (turnCounter + 1) < 16 ? 'MASTER SURGEON' : 'QUALIFIED SURGEON';
      setSurgeryDrops({
        caduceus: '1x Caduceus (100% Guaranteed)',
        bonus: bonusDrop,
        rating,
      });
      setSurgeryComplete(true);
      setSurgeryLogs((prev) => [
        `[OPERATION SUCCESSFUL] All 6 criteria satisfied! Patient cured. Surgery skill +1`,
        actionMsg,
        ...prev.slice(0, 4),
      ]);
    } else {
      setSurgeryLogs((prev) => [actionMsg, ...prev.slice(0, 4)]);
    }
  };

  const handleUseSurgeryTool = (toolId: string) => {
    if (surgeryComplete || surgeryFailed) return;

    // Hard to see rule: only Sponge can be used
    if (vitals.isHardToSee && toolId !== 'sponge') {
      setSurgeryLogs((prev) => [
        '[BLOCKED] It is becoming hard to see! You cannot use this tool until you Sponge the blood!',
        ...prev.slice(0, 4),
      ]);
      return;
    }

    switch (toolId) {
      case 'fix_it': {
        const isUnlocked = vitals.diagnosed && vitals.incisions >= vitals.targetIncisions && !vitals.organFixed;
        if (!isUnlocked) {
          if (!vitals.diagnosed) {
            setSurgeryLogs((prev) => [
              '[LOCKED] Cannot fix internal organ without diagnosis! Use Ultrasound first.',
              ...prev.slice(0, 4),
            ]);
          } else if (vitals.incisions < vitals.targetIncisions) {
            setSurgeryLogs((prev) => [
              `[LOCKED: CUT TO DEPTH ${vitals.targetIncisions}] Current depth is ${vitals.incisions}.`,
              ...prev.slice(0, 4),
            ]);
          } else {
            setSurgeryLogs((prev) => [
              '[INFO] Internal condition is already repaired!',
              ...prev.slice(0, 4),
            ]);
          }
          return;
        }

        // Pressing Fix It while patient is AWAKE causes instant Malpractice/Failure!
        if (vitals.patientStatus === 'Awake') {
          triggerMalpractice('You operated on the internal organ while the patient was wide awake! Assigned 1 hour of Malpractice.');
          return;
        }

        // Pressing it while UNCONSCIOUS or COMING TO sets organFixed = true
        const nextBroken = activeMalady.id === 'nose_job' ? Math.max(1, vitals.brokenBones) : vitals.brokenBones;
        advanceTurn(
          {
            ...vitals,
            organFixed: true,
            fixIt: true,
            brokenBones: nextBroken,
          },
          `> You fixed the ${activeMalady.name}! Now stitch incisions & stabilize vitals.`
        );
        break;
      }

      case 'scalpel': {
        if (vitals.patientStatus === 'Awake') {
          // Slicing an awake patient causes instant malpractice!
          triggerMalpractice('You sliced the patient while they were wide awake! Assigned 1 hour of Malpractice.');
          return;
        } else {
          advanceTurn(
            {
              ...vitals,
              incisions: Math.min(6, vitals.incisions + 1),
              bleeding: Math.min(5, vitals.bleeding + 1),
            },
            `Turn ${turnCounter}: Incision made with Scalpel (Depth: ${vitals.incisions + 1} / Target: ${vitals.targetIncisions}).`
          );
        }
        break;
      }

      case 'sponge': {
        const nextBleeding = Math.max(0, vitals.bleeding - 1);
        advanceTurn(
          {
            ...vitals,
            bleeding: nextBleeding,
            isHardToSee: false,
          },
          `Turn ${turnCounter}: Sponged surgical site. Visibility restored, bleeding reduced.`
        );
        break;
      }

      case 'anesthetic': {
        advanceTurn(
          {
            ...vitals,
            patientStatus: 'Unconscious',
            anestheticTurnsLeft: 5,
          },
          `Turn ${turnCounter}: Anesthetic administered. Patient is sound asleep for 5 turns.`
        );
        break;
      }

      case 'antiseptic': {
        advanceTurn(
          {
            ...vitals,
            sanitation: 'Clean',
          },
          `Turn ${turnCounter}: Antiseptic applied. Operating field sanitized.`
        );
        break;
      }

      case 'clamp': {
        advanceTurn(
          {
            ...vitals,
            bleeding: 0,
          },
          `Turn ${turnCounter}: Clamped bleeders. Bleeding halted completely.`
        );
        break;
      }

      case 'ultrasound': {
        advanceTurn(
          {
            ...vitals,
            diagnosed: true,
            ultrasoundDone: true,
          },
          `Turn ${turnCounter}: Ultrasound scan complete! Diagnosed ${activeMalady.name}. Located ${vitals.shatteredBones} shattered & ${vitals.brokenBones} broken bones.`
        );
        break;
      }

      case 'labkit': {
        advanceTurn(
          {
            ...vitals,
            labKitDone: true,
          },
          `Turn ${turnCounter}: Lab Kit analyzed tissue cultures. Antibacterial pathway unlocked.`
        );
        break;
      }

      case 'pins': {
        if (vitals.incisions === 0) {
          setSurgeryLogs((prev) => [
            '[ERROR] Cannot insert Surgical Pins through unbroken skin! Incision required first.',
            ...prev.slice(0, 4),
          ]);
          return;
        }
        if (vitals.shatteredBones > 0) {
          advanceTurn(
            {
              ...vitals,
              shatteredBones: vitals.shatteredBones - 1,
              brokenBones: vitals.brokenBones + 1,
            },
            `Turn ${turnCounter}: Inserted Pins. Converted 1 Shattered bone into 1 Broken bone.`
          );
        } else {
          advanceTurn(
            vitals,
            `Turn ${turnCounter}: No shattered bones require pinning.`
          );
        }
        break;
      }

      case 'splint': {
        if (vitals.incisions > 0) {
          setSurgeryLogs((prev) => [
            '[WARNING] Close incisions with Stitches before applying exterior Splints!',
            ...prev.slice(0, 4),
          ]);
          return;
        }
        if (vitals.brokenBones > 0) {
          advanceTurn(
            {
              ...vitals,
              brokenBones: vitals.brokenBones - 1,
            },
            `Turn ${turnCounter}: Splint applied. 1 Broken bone fixed! (${vitals.brokenBones - 1} left).`
          );
        } else {
          advanceTurn(
            vitals,
            `Turn ${turnCounter}: No broken bones require splinting.`
          );
        }
        break;
      }

      case 'stitches': {
        if (vitals.incisions > 0) {
          advanceTurn(
            {
              ...vitals,
              incisions: vitals.incisions - 1,
            },
            `Turn ${turnCounter}: Closed incision with Stitches. (${vitals.incisions - 1} open incisions remain).`
          );
        } else {
          advanceTurn(vitals, `Turn ${turnCounter}: No open incisions to stitch.`);
        }
        break;
      }

      case 'antibiotics': {
        const tempDrop = vitals.labKitDone ? 2.2 : (activeMalady.id === 'chaos_infection' ? 0.4 : 0.8);
        advanceTurn(
          {
            ...vitals,
            temp: +Math.max(98.6, vitals.temp - tempDrop).toFixed(1),
            antibioticsCount: vitals.antibioticsCount + 1,
          },
          `Turn ${turnCounter}: Antibiotics delivered. Temp decreased by ${tempDrop}°F.`
        );
        break;
      }

      case 'defibrillator': {
        advanceTurn(
          {
            ...vitals,
            hasHeartStopped: false,
            cardiacTurnsLeft: 2,
            pulseNumeric: 50,
            pulse: 'Slow',
          },
          `Turn ${turnCounter}: ⚡ SHOCKED! Defibrillator restored cardiac rhythm.`
        );
        break;
      }

      case 'transfusion': {
        advanceTurn(
          {
            ...vitals,
            pulseNumeric: 90,
            pulse: 'Normal',
            hasHeartStopped: false,
            cardiacTurnsLeft: 2,
          },
          `Turn ${turnCounter}: Transfusion bag infused. Blood volume & pulse normalized (90 BPM).`
        );
        break;
      }
    }
  };

  const handleResetSurgery = (maladyId: string) => {
    const malady = SURGERY_MALADIES.find((m) => m.id === maladyId) || SURGERY_MALADIES[0];
    setSelectedMaladyId(malady.id);
    setVitals({
      temp: malady.defaultVitals.temp ?? 98.6,
      pulse: malady.defaultVitals.pulse ?? 'Normal',
      pulseNumeric: malady.defaultVitals.pulseNumeric ?? 85,
      incisions: malady.defaultVitals.incisions ?? 0,
      targetIncisions: malady.targetIncisions,
      organFixed: malady.organFixed,
      diagnosed: malady.diagnosed,
      bleeding: malady.defaultVitals.bleeding ?? 0,
      shatteredBones: malady.defaultVitals.shatteredBones ?? 0,
      brokenBones: malady.defaultVitals.brokenBones ?? 0,
      patientStatus: malady.defaultVitals.patientStatus ?? 'Awake',
      anestheticTurnsLeft: 0,
      sanitation: malady.defaultVitals.sanitation ?? 'Clean',
      isHardToSee: false,
      labKitDone: malady.defaultVitals.labKitDone ?? false,
      ultrasoundDone: malady.defaultVitals.ultrasoundDone ?? false,
      hasHeartStopped: false,
      cardiacTurnsLeft: 2,
      fixIt: malady.organFixed,
      antibioticsCount: 0,
    });
    setTurnCounter(1);
    setSurgeryComplete(false);
    setSurgeryFailed(false);
    setFailureReason('');
    setSurgeryDrops(null);
    setSurgeryLogs([`Admitted patient with ${malady.name}. ${malady.description}`]);
  };

  const handleNextMalady = () => {
    const currentIndex = SURGERY_MALADIES.findIndex((m) => m.id === selectedMaladyId);
    const nextIndex = (currentIndex + 1) % SURGERY_MALADIES.length;
    const nextMalady = SURGERY_MALADIES[nextIndex];
    handleResetSurgery(nextMalady.id);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
      {/* TOP SEGMENTED SWITCHER (2-WAY 50/50 MONOCHROME TOGGLE) */}
      <View style={styles.topSegmentedContainer}>
        <Pressable
          style={[styles.topSegmentBtn, activeSubTool === 'startopia' && styles.topSegmentBtnActive]}
          onPress={() => setActiveSubTool('startopia')}
        >
          <Rocket size={13} color={activeSubTool === 'startopia' ? COLORS.invertedText : COLORS.textMuted} />
          <Text style={[styles.topSegmentBtnText, activeSubTool === 'startopia' && styles.topSegmentBtnTextActive]}>
            STARTOPIA
          </Text>
        </Pressable>

        <Pressable
          style={[styles.topSegmentBtn, activeSubTool === 'surgery' && styles.topSegmentBtnActive]}
          onPress={() => setActiveSubTool('surgery')}
        >
          <HeartPulse size={13} color={activeSubTool === 'surgery' ? COLORS.invertedText : COLORS.textMuted} />
          <Text style={[styles.topSegmentBtnText, activeSubTool === 'surgery' && styles.topSegmentBtnTextActive]}>
            SURGERY
          </Text>
        </Pressable>
      </View>

      {/* ========================================================= */}
      {/* 1. STARTOPIA VOYAGE SIMULATOR & SOLVER                   */}
      {/* ========================================================= */}
      {activeSubTool === 'startopia' && (
        <View>
          {/* Top CRT / HUD Visual Encounter Monitor */}
          <View style={SHARED_STYLES.card}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.headerTitleGroup}>
                <Rocket size={16} color={COLORS.text} />
                <Text style={SHARED_STYLES.monoHeading}>STARTOPIA ENCOUNTER RADAR</Text>
              </View>
              <Pressable style={styles.miniResetBtn} onPress={handleResetStartopia}>
                <RotateCcw size={12} color={COLORS.text} />
                <Text style={styles.miniResetText}>RESET BRIDGE</Text>
              </Pressable>
            </View>

            {/* Dynamic Vector SVG Encounter Viewport */}
            <StartopiaEncounterMonitor
              missionId={activeMission.id}
              stepIndex={stepIndex}
              totalSteps={activeMission.toolSequence.length}
              isHazard={isEncounterHazard}
            />

            {/* 3 Segmented Survival Bars */}
            <View style={styles.survivalBarsBox}>
              <View style={styles.survivalRow}>
                <Text style={styles.survivalLabel}>HULL INTEGRITY</Text>
                <Text style={styles.survivalValueMono}>{renderSegmentedBar(hull)}</Text>
              </View>
              <View style={styles.survivalRow}>
                <Text style={styles.survivalLabel}>CREW HEALTH</Text>
                <Text style={styles.survivalValueMono}>{renderSegmentedBar(crew)}</Text>
              </View>
              <View style={styles.survivalRow}>
                <Text style={styles.survivalLabel}>REPUTATION</Text>
                <Text style={styles.survivalValueMono}>{renderSegmentedBar(reputation)}</Text>
              </View>
            </View>
          </View>

          {/* Mode Switcher: Academy Guide vs Quick Solver */}
          <View style={SHARED_STYLES.card}>
            <View style={styles.modeToggleRow}>
              <Pressable
                style={[styles.subModeBtn, startopiaMode === 'ACADEMY' && styles.subModeBtnActive]}
                onPress={() => setStartopiaMode('ACADEMY')}
              >
                <Text style={[styles.subModeBtnText, startopiaMode === 'ACADEMY' && styles.subModeBtnTextActive]}>
                  ACADEMY / PRACTICE
                </Text>
              </Pressable>
              <Pressable
                style={[styles.subModeBtn, startopiaMode === 'SOLVER' && styles.subModeBtnActive]}
                onPress={() => setStartopiaMode('SOLVER')}
              >
                <Text style={[styles.subModeBtnText, startopiaMode === 'SOLVER' && styles.subModeBtnTextActive]}>
                  QUICK SOLVER CHEATSHEET
                </Text>
              </Pressable>
            </View>

            {/* Mission Selector Pills */}
            <Text style={[SHARED_STYLES.sectionLabel, { marginTop: 12 }]}>[ SELECT MISSION SECTOR ]</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalPills}>
              {STARTOPIA_MISSIONS.map((mission) => {
                const isSelected = mission.id === selectedMissionId;
                return (
                  <Pressable
                    key={mission.id}
                    style={[
                      styles.missionPill,
                      isSelected ? styles.missionPillActive : styles.missionPillInactive,
                    ]}
                    onPress={() => {
                      setSelectedMissionId(mission.id);
                      setStepIndex(0);
                      setIsEncounterHazard(false);
                      setMissionComplete(false);
                      setMissionFailed(false);
                      setTelemetryLogs([`Approaching ${mission.name}. Hazard detected: ${mission.hazards}`]);
                    }}
                  >
                    <Text style={[styles.missionPillTitle, isSelected && styles.missionPillTitleActive]}>
                      {mission.name}
                    </Text>
                    <Text style={[styles.missionPillSub, isSelected && styles.missionPillSubActive]}>
                      {mission.toolSequence.length} Steps · {mission.rewardTier.split(' ')[0]}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* ACADEMY / PRACTICE MODE */}
            {startopiaMode === 'ACADEMY' ? (
              <View style={{ marginTop: 12 }}>
                {/* Guide Mode Toggle */}
                <View style={styles.guideToggleRow}>
                  <View style={styles.headerTitleGroup}>
                    <Text style={styles.guideStatusText}>
                      MODE: {isBlindPractice ? 'BLIND MEMORY PRACTICE' : 'ACADEMY STEP GUIDE'}
                    </Text>
                  </View>
                  <Pressable
                    style={styles.blindToggleBtn}
                    onPress={() => setIsBlindPractice(!isBlindPractice)}
                  >
                    {isBlindPractice ? (
                      <>
                        <EyeOff size={12} color={COLORS.text} />
                        <Text style={styles.blindToggleText}>BLIND</Text>
                      </>
                    ) : (
                      <>
                        <Eye size={12} color={COLORS.invertedText} />
                        <Text style={styles.blindToggleTextActive}>GUIDE ON</Text>
                      </>
                    )}
                  </Pressable>
                </View>

                {/* Step Tracker Bar */}
                <View style={styles.stepTrackerBox}>
                  <View style={styles.stepTrackerHeader}>
                    <Text style={styles.stepTrackerTitle}>{activeMission.name}</Text>
                    <View style={missionComplete ? SHARED_STYLES.badgeTier1 : SHARED_STYLES.badgeTier2}>
                      <Text style={missionComplete ? SHARED_STYLES.badgeTier1Text : SHARED_STYLES.badgeTier2Text}>
                        {missionComplete ? 'ACCOMPLISHED' : `STEP ${stepIndex + 1} OF ${activeMission.toolSequence.length}`}
                      </Text>
                    </View>
                  </View>

                  {/* Visual Steps Dots */}
                  <View style={styles.stepDotsRow}>
                    {activeMission.toolSequence.map((toolCode, idx) => {
                      const isPast = idx < stepIndex;
                      const isCurrent = idx === stepIndex;
                      return (
                        <View
                          key={idx}
                          style={[
                            styles.stepDot,
                            isPast && styles.stepDotPast,
                            isCurrent && styles.stepDotCurrent,
                          ]}
                        >
                          <Text
                            style={[
                              styles.stepDotText,
                              (isPast || isCurrent) && styles.stepDotTextActive,
                            ]}
                          >
                            {!isBlindPractice ? toolCode.toUpperCase() : idx + 1}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                </View>

                {/* 12-BUTTON TACTICAL GRID (3x4) WITH CUSTOM SVG ICONS */}
                <Text style={[SHARED_STYLES.sectionLabel, { marginTop: 14 }]}>
                  [ STAR TACTICAL GRID — SELECT REQUIRED TOOL ]
                </Text>
                <View style={styles.tacticalGrid}>
                  {STARTOPIA_TOOLS.map((tool) => {
                    const isRecommended = !isBlindPractice && tool.id === expectedToolId && !missionComplete;
                    return (
                      <Pressable
                        key={tool.id}
                        style={[
                          styles.tacticalBtn,
                          isRecommended && styles.tacticalBtnRecommended,
                        ]}
                        onPress={() => handleExecuteStartopiaTool(tool)}
                      >
                        <View style={styles.tacticalBtnTop}>
                          <StartopiaToolIcon
                            toolId={tool.id}
                            size={18}
                            color={isRecommended ? COLORS.invertedText : COLORS.text}
                          />
                          <Text
                            style={[
                              styles.tacticalCodeText,
                              isRecommended && styles.tacticalCodeTextActive,
                            ]}
                          >
                            [{tool.code}]
                          </Text>
                        </View>
                        <Text
                          style={[
                            styles.tacticalName,
                            isRecommended && styles.tacticalNameActive,
                          ]}
                          numberOfLines={1}
                        >
                          {tool.name}
                        </Text>
                        <Text
                          style={[
                            styles.tacticalCategory,
                            isRecommended && styles.tacticalCategoryActive,
                          ]}
                        >
                          {tool.category}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                {/* Telemetry Log */}
                <View style={styles.telemetryLog}>
                  <Text style={styles.telemetryLabel}>[ VOYAGE TELEMETRY & ENCOUNTER LOG ]</Text>
                  {telemetryLogs.map((logMsg, i) => (
                    <Text key={i} style={styles.telemetryText}>
                      &gt; {logMsg}
                    </Text>
                  ))}
                </View>
              </View>
            ) : (
              /* QUICK SOLVER MODE (Cheat Sheet) */
              <View style={{ marginTop: 12 }}>
                <Text style={SHARED_STYLES.sectionLabel}>[ ALL MISSION SEQUENCES (100% WIKI ACCURATE) ]</Text>
                <View style={styles.solverList}>
                  {STARTOPIA_MISSIONS.map((m) => (
                    <View key={m.id} style={styles.solverCard}>
                      <View style={styles.solverCardTop}>
                        <Text style={styles.solverMissionName}>{m.name}</Text>
                        <Text style={styles.solverReward}>{m.rewardTier}</Text>
                      </View>
                      <Text style={styles.solverHazards}>{m.hazards}</Text>

                      {/* Numbered Sequence Badges with SVG Icons */}
                      <View style={styles.sequenceRow}>
                        {m.toolSequence.map((toolId, idx) => {
                          const toolObj = STARTOPIA_TOOLS.find((t) => t.id === toolId);
                          return (
                            <View key={idx} style={styles.sequenceStep}>
                              <Text style={styles.stepNum}>{idx + 1}</Text>
                              <StartopiaToolIcon toolId={toolId} size={14} color={COLORS.text} />
                              <Text style={styles.stepToolName}>{toolObj?.code || toolId}</Text>
                              {idx < m.toolSequence.length - 1 && (
                                <ChevronRight size={10} color={COLORS.textDim} style={{ marginLeft: 2 }} />
                              )}
                            </View>
                          );
                        })}
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </View>
        </View>
      )}

      {/* ========================================================= */}
      {/* 2. SURGERY MALADY SOLVER & FREE PRACTICE SIMULATOR       */}
      {/* ========================================================= */}
      {activeSubTool === 'surgery' && (
        <View>
          {/* Smart Solver Assistant Banner */}
          <View style={styles.smartAssistantBanner}>
            <View style={styles.assistantHeader}>
              <View style={styles.headerTitleGroup}>
                <Zap size={15} color={COLORS.invertedText} />
                <Text style={styles.assistantBadgeTitle}>SMART SURGEON ASSISTANT</Text>
              </View>
              <View style={styles.assistantActionTag}>
                <Text style={styles.assistantActionTagText}>OPTIMAL NEXT MOVE</Text>
              </View>
            </View>
            <Text style={styles.assistantToolText}>{smartAssistantAdvice.tool.toUpperCase()}</Text>
            <Text style={styles.assistantReasonText}>{smartAssistantAdvice.reason}</Text>
          </View>

          {/* Patient ECG & Real-Time Anatomy X-Ray Monitor */}
          <View style={SHARED_STYLES.card}>
            <View style={styles.cardHeaderRow}>
              <View style={styles.headerTitleGroup}>
                <HeartPulse size={16} color={COLORS.text} />
                <Text style={SHARED_STYLES.monoHeading}>MEDICAL MONITOR & X-RAY</Text>
              </View>
              <Pressable
                style={styles.miniResetBtn}
                onPress={() => handleResetSurgery(selectedMaladyId)}
              >
                <RotateCcw size={12} color={COLORS.text} />
                <Text style={styles.miniResetText}>RESET CASE</Text>
              </Pressable>
            </View>

            {/* Visual SVG ECG & Torso */}
            <SurgeryMedicalMonitor vitals={vitals} />

            {/* Vitals Readout Strip */}
            <View style={styles.vitalsStripContainer}>
              <View style={styles.vitalsStripCol}>
                <Text style={styles.vitalsStripLabel}>STATUS</Text>
                <Text style={styles.vitalsStripVal}>{vitals.patientStatus.toUpperCase()}</Text>
              </View>
              <View style={styles.vitalsStripCol}>
                <Text style={styles.vitalsStripLabel}>BODY TEMP</Text>
                <Text style={styles.vitalsStripVal}>{vitals.temp.toFixed(1)}°F</Text>
              </View>
              <View style={styles.vitalsStripCol}>
                <Text style={styles.vitalsStripLabel}>SANITATION</Text>
                <Text style={styles.vitalsStripVal}>{vitals.sanitation.toUpperCase()}</Text>
              </View>
              <View style={styles.vitalsStripCol}>
                <Text style={styles.vitalsStripLabel}>BLEEDING</Text>
                <Text style={styles.vitalsStripVal}>LVL {vitals.bleeding}</Text>
              </View>
            </View>
          </View>

          {/* Malady Selector & Tool Tray */}
          <View style={SHARED_STYLES.card}>
            {/* Malady Selector Pills */}
            <Text style={SHARED_STYLES.sectionLabel}>[ SELECT SURGICAL MALADY ]</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalPills}>
              {SURGERY_MALADIES.map((malady) => {
                const isSelected = malady.id === selectedMaladyId;
                return (
                  <Pressable
                    key={malady.id}
                    style={[
                      styles.missionPill,
                      isSelected ? styles.missionPillActive : styles.missionPillInactive,
                    ]}
                    onPress={() => handleResetSurgery(malady.id)}
                  >
                    <Text style={[styles.missionPillTitle, isSelected && styles.missionPillTitleActive]}>
                      {malady.name}
                    </Text>
                    <Text style={[styles.missionPillSub, isSelected && styles.missionPillSubActive]}>
                      {malady.difficulty}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* IN-GAME GROWTOPIA SURGERY STATUS DIALOG CARD */}
            <View style={[styles.statusDialogCard, vitals.isHardToSee && styles.statusDialogCardHardToSee]}>
              <View style={styles.statusDialogHeader}>
                <View style={styles.statusDialogTitleRow}>
                  <Activity size={14} color={COLORS.text} />
                  <Text style={styles.statusDialogTitle}>GROWTOPIA SURGERY STATUS DIALOG</Text>
                </View>
                <View
                  style={[
                    styles.statusDiagnosisBadge,
                    vitals.diagnosed ? styles.statusDiagnosisBadgeActive : styles.statusDiagnosisBadgeDim,
                  ]}
                >
                  <Text
                    style={[
                      styles.statusDiagnosisBadgeText,
                      vitals.diagnosed ? styles.statusDiagnosisBadgeTextActive : styles.statusDiagnosisBadgeTextDim,
                    ]}
                  >
                    {vitals.diagnosed ? 'DIAGNOSED' : 'UNDIAGNOSED'}
                  </Text>
                </View>
              </View>

              {/* Patient Diagnosis Line */}
              <View style={styles.diagnosisLineBox}>
                <Text style={styles.diagnosisLineText}>
                  {vitals.diagnosed
                    ? `The patient is suffering from ${activeMalady.name}.`
                    : 'The patient has not been diagnosed.'}
                </Text>
              </View>

              {/* Visibility / Blood Pool Warning Banner */}
              {vitals.isHardToSee && (
                <View style={styles.visibilityWarningBox}>
                  <AlertTriangle size={14} color={COLORS.invertedText} />
                  <Text style={styles.visibilityWarningText}>
                    &quot;It is becoming hard to see your work!&quot; (Non-sponge tools blocked until Sponge is used)
                  </Text>
                </View>
              )}

              {/* Pulse Bar & Indicator */}
              <View style={styles.pulseSection}>
                <View style={styles.pulseHeaderRow}>
                  <Text style={styles.pulseTitle}>PULSE STATUS</Text>
                  <Text style={styles.pulseValue}>
                    {vitals.hasHeartStopped || vitals.pulseNumeric <= 0
                      ? 'STOPPED (0 BPM) · USE DEFIBRILLATOR!'
                      : vitals.pulseNumeric < 40
                      ? `EXTREMELY WEAK (${vitals.pulseNumeric} BPM) · REQUIRES TRANSFUSION`
                      : vitals.pulseNumeric < 80
                      ? `WEAK (${vitals.pulseNumeric} BPM)`
                      : `STRONG (${vitals.pulseNumeric} BPM)`}
                  </Text>
                </View>
                <View style={styles.pulseTrack}>
                  <View
                    style={[
                      styles.pulseFill,
                      {
                        width: `${Math.max(0, Math.min(100, vitals.pulseNumeric))}%`,
                        backgroundColor: vitals.pulseNumeric < 40 ? COLORS.goldActive : COLORS.badgeSurplusText,
                      },
                    ]}
                  />
                </View>
              </View>

              {/* Live Vitals Matrix Grid */}
              <View style={styles.vitalsMatrixGrid}>
                {/* Consciousness */}
                <View style={styles.vitalsMatrixCell}>
                  <Text style={styles.vitalsMatrixLabel}>CONSCIOUSNESS</Text>
                  <Text style={styles.vitalsMatrixVal}>
                    {vitals.hasHeartStopped
                      ? `HEART STOPPED! (${vitals.cardiacTurnsLeft}t)`
                      : vitals.patientStatus === 'Awake'
                      ? 'AWAKE'
                      : vitals.anestheticTurnsLeft === 1
                      ? 'COMING TO! (1 turn)'
                      : `UNCONSCIOUS (${vitals.anestheticTurnsLeft}t)`}
                  </Text>
                  <Text style={styles.vitalsMatrixSub}>
                    {vitals.patientStatus === 'Awake'
                      ? 'Re-apply Anesthetic!'
                      : vitals.anestheticTurnsLeft === 1
                      ? 'Re-apply Anesthetic soon!'
                      : 'Sedation active'}
                  </Text>
                </View>

                {/* Temperature */}
                <View style={styles.vitalsMatrixCell}>
                  <Text style={styles.vitalsMatrixLabel}>TEMPERATURE</Text>
                  <Text style={styles.vitalsMatrixVal}>{vitals.temp.toFixed(1)}°F</Text>
                  <Text style={styles.vitalsMatrixSub}>
                    {vitals.temp >= 106.0
                      ? 'CRITICAL FEVER (>106°)'
                      : vitals.temp > 100.6
                      ? 'Elevated (Target ≤100.6°)'
                      : 'Stabilized (≤100.6°)'}
                  </Text>
                </View>

                {/* Operation Site */}
                <View style={styles.vitalsMatrixCell}>
                  <Text style={styles.vitalsMatrixLabel}>OPERATION SITE</Text>
                  <Text style={styles.vitalsMatrixVal}>{vitals.sanitation.toUpperCase()}</Text>
                  <Text style={styles.vitalsMatrixSub}>
                    {vitals.sanitation === 'Clean' ? 'Disinfected field' : 'Antiseptic needed'}
                  </Text>
                </View>

                {/* Incisions & Target Organ */}
                <View style={styles.vitalsMatrixCell}>
                  <Text style={styles.vitalsMatrixLabel}>INCISIONS & TARGET</Text>
                  <View style={styles.incisionBadgeRow}>
                    <Text style={styles.vitalsMatrixVal}>
                      {vitals.incisions} / {vitals.targetIncisions}
                    </Text>
                    <View
                      style={[
                        styles.organStatusBadge,
                        vitals.organFixed ? styles.organStatusBadgeFixed : styles.organStatusBadgeNeedsFix,
                      ]}
                    >
                      <Text
                        style={[
                          styles.organStatusBadgeText,
                          vitals.organFixed ? styles.organStatusBadgeTextFixed : styles.organStatusBadgeTextNeedsFix,
                        ]}
                      >
                        {vitals.organFixed ? 'ORGAN FIXED' : 'NEEDS FIXING'}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.vitalsMatrixSub}>
                    {vitals.organFixed ? 'Ready to close cuts' : `Depth ${vitals.targetIncisions} needed for Fix It!`}
                  </Text>
                </View>

                {/* Skeletal Trauma / Bones Readout */}
                <View style={styles.vitalsMatrixCell}>
                  <Text style={styles.vitalsMatrixLabel}>BONES READOUT</Text>
                  <Text style={styles.vitalsMatrixVal}>
                    {vitals.diagnosed || vitals.ultrasoundDone
                      ? `${vitals.brokenBones} Broken, ${vitals.shatteredBones} Shattered`
                      : '??? Broken, ??? Shattered'}
                  </Text>
                  <Text style={styles.vitalsMatrixSub}>
                    {!(vitals.diagnosed || vitals.ultrasoundDone)
                      ? 'Scan with Ultrasound'
                      : vitals.shatteredBones > 0
                      ? 'Pins (cuts >= 1) -> Splint'
                      : vitals.brokenBones > 0
                      ? 'Splint (incisions = 0)'
                      : 'Skeletal intact'}
                  </Text>
                </View>

                {/* Bleeding Level */}
                <View style={styles.vitalsMatrixCell}>
                  <Text style={styles.vitalsMatrixLabel}>BLEEDING LEVEL</Text>
                  <Text style={styles.vitalsMatrixVal}>
                    LVL {vitals.bleeding} {vitals.bleeding > 0 ? '⚠️' : '✓'}
                  </Text>
                  <Text style={styles.vitalsMatrixSub}>
                    {vitals.bleeding === 0 ? 'No bleeding' : 'Clamp halts · Sponge absorbs'}
                  </Text>
                </View>
              </View>
            </View>

            {/* 14-BUTTON SURGICAL TRAY WITH CUSTOM MEDICAL SVG ICONS */}
            <Text style={[SHARED_STYLES.sectionLabel, { marginTop: 14 }]}>
              [ SURGICAL INSTRUMENTS TRAY ]
            </Text>
            <View style={styles.surgeryToolsGrid}>
              {SURGERY_TOOLS.map((tool) => {
                const isOptimal = tool.name === smartAssistantAdvice.tool;
                const isBlockedByBlood = vitals.isHardToSee && tool.id !== 'sponge';
                const isFixItTool = tool.id === 'fix_it';
                const isFixItUnlocked =
                  vitals.diagnosed && vitals.incisions >= vitals.targetIncisions && !vitals.organFixed;

                let fixItStatusText = '';
                if (isFixItTool) {
                  if (vitals.organFixed) {
                    fixItStatusText = '[ ORGAN REPAIRED ✓ ]';
                  } else if (!vitals.diagnosed) {
                    fixItStatusText = '[ LOCKED: NEED DIAGNOSIS ]';
                  } else if (vitals.incisions < vitals.targetIncisions) {
                    fixItStatusText = `[ LOCKED: CUT TO DEPTH ${vitals.targetIncisions} ]`;
                  } else {
                    fixItStatusText = '[ 🔧 READY TO FIX ]';
                  }
                }

                const isLockedButton = isFixItTool && !isFixItUnlocked;

                return (
                  <Pressable
                    key={tool.id}
                    disabled={isBlockedByBlood || isLockedButton}
                    style={[
                      styles.surgeryToolBtn,
                      isOptimal && styles.surgeryToolBtnOptimal,
                      isBlockedByBlood && styles.surgeryToolBtnDisabled,
                      isFixItTool && isFixItUnlocked && styles.fixItBtnUnlocked,
                      isLockedButton && styles.surgeryToolBtnDisabled,
                    ]}
                    onPress={() => handleUseSurgeryTool(tool.id)}
                  >
                    <View style={styles.surgeryToolHeader}>
                      <SurgeryToolIcon
                        toolId={tool.id}
                        size={16}
                        color={
                          isFixItTool && isFixItUnlocked
                            ? COLORS.text
                            : isOptimal
                            ? COLORS.invertedText
                            : isBlockedByBlood || isLockedButton
                            ? COLORS.textDim
                            : COLORS.text
                        }
                      />
                      <Text
                        style={[
                          styles.surgeryToolName,
                          isOptimal && styles.surgeryToolNameOptimal,
                          (isBlockedByBlood || isLockedButton) && { color: COLORS.textDim },
                          isFixItTool && isFixItUnlocked && { color: COLORS.goldActive, fontWeight: '800' },
                        ]}
                      >
                        {tool.name}
                      </Text>
                    </View>

                    {isFixItTool ? (
                      <View style={styles.fixItBadgeContainer}>
                        <Text
                          style={[
                            styles.fixItBadgeText,
                            isFixItUnlocked && styles.fixItBadgeTextUnlocked,
                          ]}
                        >
                          {fixItStatusText}
                        </Text>
                      </View>
                    ) : (
                      <Text
                        style={[
                          styles.surgeryToolDesc,
                          isOptimal && styles.surgeryToolDescOptimal,
                          isBlockedByBlood && { color: COLORS.textDim },
                        ]}
                        numberOfLines={1}
                      >
                        {tool.purpose}
                      </Text>
                    )}
                  </Pressable>
                );
              })}
            </View>

            {/* Surgery Action Log */}
            <View style={styles.telemetryLog}>
              <Text style={styles.telemetryLabel}>[ OPERATING ROOM ACTION LOG ]</Text>
              {surgeryLogs.map((logMsg, i) => (
                <Text key={i} style={styles.telemetryText}>
                  &gt; {logMsg}
                </Text>
              ))}
            </View>
          </View>
        </View>
      )}



      {/* ========================================================= */}
      {/* 4. SURGERY COMPLETION & MALPRACTICE POPUP MODAL          */}
      {/* ========================================================= */}
      <Modal
        visible={surgeryComplete || surgeryFailed}
        transparent={true}
        animationType="fade"
        onRequestClose={() => handleResetSurgery(selectedMaladyId)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            {surgeryComplete ? (
              // SURGERY SUCCESSFUL
              <View>
                {/* Header Badge */}
                <View style={styles.modalBadgeSuccess}>
                  <CheckCircle2 size={14} color={COLORS.badgeSurplusText} />
                  <Text style={styles.modalBadgeTextSuccess}>✓ SURGERY SUCCESSFUL</Text>
                </View>

                {/* Title */}
                <Text style={styles.modalTitle}>Patient Cured: {activeMalady.name}</Text>
                <Text style={styles.modalSubtitle}>
                  All 6 Growtopia surgical criteria satisfied. Vitals stabilized and incisions closed.
                </Text>

                {/* Performance Stats Grid (3 Monochrome Boxes) */}
                <View style={styles.modalStatsGrid}>
                  <View style={styles.modalStatBox}>
                    <Text style={styles.modalStatLabel}>TURNS TAKEN</Text>
                    <Text style={styles.modalStatVal}>{turnCounter} Turns</Text>
                  </View>
                  <View style={styles.modalStatBox}>
                    <Text style={styles.modalStatLabel}>FINAL TEMP</Text>
                    <Text style={styles.modalStatVal}>{vitals.temp.toFixed(1)}°F</Text>
                  </View>
                  <View style={styles.modalStatBox}>
                    <Text style={styles.modalStatLabel}>SURGERY RATING</Text>
                    <Text style={styles.modalStatVal}>
                      {surgeryDrops?.rating ?? (turnCounter < 16 ? 'MASTER SURGEON' : 'QUALIFIED SURGEON')}
                    </Text>
                  </View>
                </View>

                {/* Simulated Growtopia Drops & Rewards */}
                <View style={styles.modalRewardsBox}>
                  <Text style={styles.modalRewardsTitle}>[ SIMULATED GROWTOPIA DROPS ]</Text>
                  <View style={styles.rewardRow}>
                    <Text style={styles.rewardBullet}>✓</Text>
                    <Text style={styles.rewardText}>+1% Surgery Skill Level</Text>
                  </View>
                  <View style={styles.rewardRow}>
                    <Text style={styles.rewardBullet}>✓</Text>
                    <Text style={styles.rewardText}>
                      {surgeryDrops?.caduceus ?? '1x Caduceus (100% Drop)'}
                    </Text>
                  </View>
                  <View style={styles.rewardRow}>
                    <Text style={styles.rewardBullet}>✓</Text>
                    <Text style={styles.rewardText}>
                      Bonus: {surgeryDrops?.bonus ?? 'Surgical Sponge / Scalpel (Refund)'}
                    </Text>
                  </View>
                </View>

                {/* Action Buttons */}
                <View style={styles.modalActionRow}>
                  <Pressable
                    style={styles.modalPrimaryBtn}
                    onPress={() => handleResetSurgery(selectedMaladyId)}
                  >
                    <Text style={styles.modalPrimaryBtnText}>[ OPERATE AGAIN ]</Text>
                  </Pressable>
                  <Pressable
                    style={styles.modalSecondaryBtn}
                    onPress={handleNextMalady}
                  >
                    <Text style={styles.modalSecondaryBtnText}>[ NEXT MALADY → ]</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              // MALPRACTICE — SURGERY FAILED
              <View>
                {/* Header Badge */}
                <View style={styles.modalBadgeFailure}>
                  <AlertTriangle size={14} color="#e74c3c" />
                  <Text style={styles.modalBadgeTextFailure}>✕ MALPRACTICE — SURGERY FAILED</Text>
                </View>

                {/* Title */}
                <Text style={styles.modalTitle}>Surgery Aborted</Text>

                {/* Failure Reason */}
                <View style={styles.modalFailureReasonBox}>
                  <Text style={styles.modalFailureReasonLabel}>CAUSE OF FAILURE</Text>
                  <Text style={styles.modalFailureReasonText}>{failureReason}</Text>
                </View>

                {/* Turns Survived Box */}
                <View style={styles.modalStatBoxFull}>
                  <Text style={styles.modalStatLabel}>TURNS SURVIVED</Text>
                  <Text style={styles.modalStatVal}>{turnCounter} Turns</Text>
                  <Text style={styles.modalStatSub}>Assigned 1 hour of Malpractice debuff.</Text>
                </View>

                {/* Try Again Button */}
                <Pressable
                  style={[styles.modalPrimaryBtn, { marginTop: 16 }]}
                  onPress={() => handleResetSurgery(selectedMaladyId)}
                >
                  <Text style={styles.modalPrimaryBtnText}>[ TRY AGAIN ]</Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  contentContainer: {
    padding: 14,
    paddingBottom: 40,
  },
  topSegmentedContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 8,
    padding: 3,
    marginBottom: 14,
  },
  topSegmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 6,
  },
  topSegmentBtnActive: {
    backgroundColor: COLORS.pillActiveBg,
  },
  topSegmentBtnText: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  topSegmentBtnTextActive: {
    color: COLORS.pillActiveText,
    fontWeight: '800',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  headerTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  miniResetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  miniResetText: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    color: COLORS.textMuted,
    fontWeight: '700',
  },
  survivalBarsBox: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 6,
    padding: 10,
    gap: 6,
    marginTop: 4,
  },
  survivalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  survivalLabel: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  survivalValueMono: {
    fontFamily: MONO_FONT,
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.text,
  },
  modeToggleRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 8,
    padding: 3,
  },
  subModeBtn: {
    flex: 1,
    paddingVertical: 7,
    alignItems: 'center',
    borderRadius: 6,
  },
  subModeBtnActive: {
    backgroundColor: COLORS.pillActiveBg,
  },
  subModeBtnText: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  subModeBtnTextActive: {
    color: COLORS.pillActiveText,
    fontWeight: '800',
  },
  horizontalPills: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 4,
  },
  missionPill: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1.5,
  },
  missionPillActive: {
    backgroundColor: COLORS.pillActiveBg,
    borderColor: COLORS.pillActiveBorder,
  },
  missionPillInactive: {
    backgroundColor: COLORS.pillInactiveBg,
    borderColor: COLORS.pillInactiveBorder,
  },
  missionPillTitle: {
    fontFamily: MONO_FONT,
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.pillInactiveText,
  },
  missionPillTitleActive: {
    color: COLORS.pillActiveText,
    fontWeight: '800',
  },
  missionPillSub: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    color: COLORS.textDim,
    marginTop: 2,
  },
  missionPillSubActive: {
    color: COLORS.pillActiveText,
    fontWeight: '700',
  },
  guideToggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  guideStatusText: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  blindToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  blindToggleText: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.text,
  },
  blindToggleTextActive: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.gold,
  },
  stepTrackerBox: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 8,
    padding: 12,
  },
  stepTrackerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  stepTrackerTitle: {
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.gold,
  },
  stepDotsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  stepDot: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1,
    borderColor: COLORS.slotBorder,
  },
  stepDotPast: {
    backgroundColor: COLORS.card,
    borderColor: COLORS.border,
  },
  stepDotCurrent: {
    backgroundColor: COLORS.pillActiveBg,
    borderColor: COLORS.pillActiveBorder,
  },
  stepDotText: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.textDim,
  },
  stepDotTextActive: {
    color: COLORS.pillActiveText,
    fontWeight: '900',
  },
  tacticalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tacticalBtn: {
    flexBasis: '31%',
    flexGrow: 1,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 8,
    padding: 8,
  },
  tacticalBtnRecommended: {
    borderColor: COLORS.cyanGlow,
    borderWidth: 1.5,
    backgroundColor: COLORS.blueActiveBg,
  },
  tacticalBtnTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  tacticalCodeText: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.textDim,
  },
  tacticalCodeTextActive: {
    color: COLORS.gold,
  },
  tacticalName: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    fontWeight: '700',
    color: COLORS.text,
  },
  tacticalNameActive: {
    color: COLORS.text,
    fontWeight: '900',
  },
  tacticalCategory: {
    fontFamily: MONO_FONT,
    fontSize: 7.5,
    color: COLORS.textDim,
    marginTop: 2,
  },
  tacticalCategoryActive: {
    color: COLORS.gold,
  },
  telemetryLog: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 8,
    padding: 10,
    marginTop: 12,
  },
  telemetryLabel: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    fontWeight: '800',
    color: COLORS.gold,
    marginBottom: 6,
  },
  telemetryText: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    color: COLORS.textMuted,
    lineHeight: 14,
  },
  solverList: {
    gap: 10,
  },
  solverCard: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 8,
    padding: 12,
  },
  solverCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  solverMissionName: {
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.gold,
  },
  solverReward: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.badgeSurplusText,
  },
  solverHazards: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    color: COLORS.textDim,
    marginBottom: 8,
  },
  sequenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    backgroundColor: COLORS.card,
    borderRadius: 6,
    padding: 8,
  },
  sequenceStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  stepNum: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    fontWeight: '900',
    backgroundColor: COLORS.pillActiveBg,
    color: COLORS.pillActiveText,
    width: 14,
    height: 14,
    textAlign: 'center',
    borderRadius: 7,
  },
  stepToolName: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    fontWeight: '700',
    color: COLORS.text,
  },
  smartAssistantBanner: {
    backgroundColor: COLORS.card,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderTopColor: COLORS.dialogBorderTopLeft,
    borderLeftColor: COLORS.dialogBorderTopLeft,
    borderBottomColor: COLORS.dialogBorderBottomRight,
    borderRightColor: COLORS.dialogBorderBottomRight,
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
  },
  assistantHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  assistantBadgeTitle: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.gold,
    letterSpacing: 0.8,
  },
  assistantActionTag: {
    backgroundColor: COLORS.badgePrimaryBg,
    borderWidth: 1,
    borderColor: COLORS.badgePrimaryBorder,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  assistantActionTagText: {
    fontFamily: MONO_FONT,
    fontSize: 8,
    fontWeight: '800',
    color: COLORS.badgePrimaryText,
  },
  assistantToolText: {
    fontFamily: MONO_FONT,
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.goldActive,
    letterSpacing: 0.8,
    marginVertical: 2,
  },
  assistantReasonText: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    color: COLORS.textMuted,
    fontWeight: '600',
    lineHeight: 14,
  },
  vitalsStripContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 6,
    padding: 8,
    marginTop: 4,
  },
  vitalsStripCol: {
    flex: 1,
    alignItems: 'center',
  },
  vitalsStripLabel: {
    fontFamily: MONO_FONT,
    fontSize: 8,
    fontWeight: '700',
    color: COLORS.textDim,
    marginBottom: 2,
  },
  vitalsStripVal: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.text,
  },
  surgeryToolsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  surgeryToolBtn: {
    flexBasis: '31%',
    flexGrow: 1,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 8,
    padding: 8,
  },
  surgeryToolBtnOptimal: {
    borderColor: COLORS.cyanGlow,
    borderWidth: 1.5,
    backgroundColor: COLORS.blueActiveBg,
  },
  surgeryToolBtnDisabled: {
    opacity: 0.35,
  },
  surgeryToolHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  surgeryToolName: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.text,
  },
  surgeryToolNameOptimal: {
    color: COLORS.text,
    fontWeight: '900',
  },
  surgeryToolDesc: {
    fontFamily: MONO_FONT,
    fontSize: 7.5,
    color: COLORS.textDim,
  },
  surgeryToolDescOptimal: {
    color: COLORS.gold,
    fontWeight: '600',
  },

  // SURGERY STATUS DIALOG & MONITOR STYLES
  statusDialogCard: {
    backgroundColor: COLORS.card,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderTopColor: COLORS.dialogBorderTopLeft,
    borderLeftColor: COLORS.dialogBorderTopLeft,
    borderBottomColor: COLORS.dialogBorderBottomRight,
    borderRightColor: COLORS.dialogBorderBottomRight,
    borderRadius: 8,
    padding: 12,
    marginTop: 14,
    marginBottom: 6,
  },
  statusDialogCardHardToSee: {
    borderColor: COLORS.goldActive,
    borderWidth: 2,
  },
  statusDialogHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusDialogTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusDialogTitle: {
    fontFamily: MONO_FONT,
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.gold,
    letterSpacing: 0.5,
  },
  statusDiagnosisBadge: {
    paddingVertical: 2,
    paddingHorizontal: 7,
    borderRadius: 4,
    borderWidth: 1,
  },
  statusDiagnosisBadgeActive: {
    backgroundColor: COLORS.badgePrimaryBg,
    borderColor: COLORS.badgePrimaryBorder,
  },
  statusDiagnosisBadgeDim: {
    backgroundColor: COLORS.cardInner,
    borderColor: COLORS.slotBorder,
  },
  statusDiagnosisBadgeText: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    fontWeight: '800',
  },
  statusDiagnosisBadgeTextActive: {
    color: COLORS.badgePrimaryText,
  },
  statusDiagnosisBadgeTextDim: {
    color: COLORS.textDim,
  },
  diagnosisLineBox: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginBottom: 10,
  },
  diagnosisLineText: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.text,
  },
  visibilityWarningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.goldActive,
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginBottom: 10,
  },
  visibilityWarningText: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.gold,
    flex: 1,
  },
  pulseSection: {
    marginBottom: 12,
  },
  pulseHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  pulseTitle: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    fontWeight: '700',
    color: COLORS.textDim,
  },
  pulseValue: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.text,
  },
  pulseTrack: {
    height: 7,
    backgroundColor: COLORS.cardInner,
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.slotBorder,
  },
  pulseFill: {
    height: '100%',
    borderRadius: 3,
  },
  vitalsMatrixGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  vitalsMatrixCell: {
    width: '48.5%',
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 6,
    padding: 8,
  },
  vitalsMatrixLabel: {
    fontFamily: MONO_FONT,
    fontSize: 8,
    fontWeight: '700',
    color: COLORS.gold,
    marginBottom: 2,
  },
  vitalsMatrixVal: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.text,
  },
  vitalsMatrixSub: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  incisionBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  organStatusBadge: {
    paddingVertical: 1,
    paddingHorizontal: 5,
    borderRadius: 3,
  },
  organStatusBadgeFixed: {
    backgroundColor: COLORS.badgeSurplusBg,
    borderWidth: 1,
    borderColor: COLORS.badgeSurplusBorder,
  },
  organStatusBadgeNeedsFix: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1,
    borderColor: COLORS.slotBorder,
  },
  organStatusBadgeText: {
    fontFamily: MONO_FONT,
    fontSize: 7.5,
    fontWeight: '900',
  },
  organStatusBadgeTextFixed: {
    color: COLORS.badgeSurplusText,
  },
  organStatusBadgeTextNeedsFix: {
    color: COLORS.textMuted,
  },

  // FIX IT BUTTON STYLES
  fixItBtnUnlocked: {
    borderWidth: 2,
    borderColor: COLORS.goldActive,
    backgroundColor: COLORS.cardInner,
  },
  fixItBadgeContainer: {
    marginTop: 3,
  },
  fixItBadgeText: {
    fontFamily: MONO_FONT,
    fontSize: 7.5,
    fontWeight: '700',
    color: COLORS.textDim,
  },
  fixItBadgeTextUnlocked: {
    color: COLORS.goldActive,
    fontWeight: '800',
  },

  // SURGERY COMPLETION & MALPRACTICE MODAL
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(3, 11, 20, 0.88)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: COLORS.card,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderTopColor: COLORS.dialogBorderTopLeft,
    borderLeftColor: COLORS.dialogBorderTopLeft,
    borderBottomColor: COLORS.dialogBorderBottomRight,
    borderRightColor: COLORS.dialogBorderBottomRight,
    borderRadius: 8,
    padding: 20,
  },
  modalBadgeSuccess: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.badgeSurplusBg,
    borderWidth: 1,
    borderColor: COLORS.badgeSurplusBorder,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 999,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  modalBadgeTextSuccess: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.badgeSurplusText,
  },
  modalBadgeFailure: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#380c10',
    borderWidth: 1,
    borderColor: '#e74c3c',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 999,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  modalBadgeTextFailure: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '800',
    color: '#e74c3c',
  },
  modalTitle: {
    fontFamily: MONO_FONT,
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.gold,
    marginBottom: 6,
  },
  modalSubtitle: {
    color: COLORS.textMuted,
    fontSize: 12.5,
    lineHeight: 18,
    marginBottom: 16,
  },
  modalStatsGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  modalStatBox: {
    flex: 1,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 8,
    padding: 10,
    alignItems: 'center',
  },
  modalStatLabel: {
    fontFamily: MONO_FONT,
    fontSize: 8.5,
    fontWeight: '800',
    color: COLORS.gold,
    marginBottom: 4,
  },
  modalStatVal: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
  },
  modalRewardsBox: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 8,
    padding: 12,
    marginBottom: 18,
  },
  modalRewardsTitle: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    fontWeight: '800',
    color: COLORS.gold,
    marginBottom: 8,
  },
  rewardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  rewardBullet: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.badgeSurplusText,
  },
  rewardText: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    color: COLORS.text,
  },
  modalActionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  modalPrimaryBtn: {
    flex: 1,
    backgroundColor: COLORS.pillActiveBg,
    borderWidth: 1.5,
    borderTopColor: '#FFF4A3',
    borderLeftColor: '#FFF4A3',
    borderBottomColor: '#B28F00',
    borderRightColor: '#B28F00',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalPrimaryBtnText: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.pillActiveText,
  },
  modalSecondaryBtn: {
    flex: 1,
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSecondaryBtnText: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  modalFailureReasonBox: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  modalFailureReasonLabel: {
    fontFamily: MONO_FONT,
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.gold,
    marginBottom: 4,
  },
  modalFailureReasonText: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.text,
  },
  modalStatBoxFull: {
    backgroundColor: COLORS.cardInner,
    borderWidth: 1.5,
    borderColor: COLORS.slotBorder,
    borderTopColor: COLORS.slotBorderTopLeft,
    borderLeftColor: COLORS.slotBorderTopLeft,
    borderBottomColor: COLORS.slotBorderBottomRight,
    borderRightColor: COLORS.slotBorderBottomRight,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginBottom: 8,
  },
  modalStatSub: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    color: COLORS.textDim,
    marginTop: 4,
  },
});
