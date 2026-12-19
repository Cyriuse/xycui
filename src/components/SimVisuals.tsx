import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, {
  Path,
  Rect,
  Circle,
  Line,
  Polyline,
  Polygon,
  G,
} from 'react-native-svg';
import { COLORS } from '../constants/theme';
import { PatientVitals } from '../types';

interface StartopiaEncounterProps {
  missionId: string;
  stepIndex: number;
  totalSteps: number;
  isHazard?: boolean;
}

/**
 * Retro-Digital CRT / HUD Startopia Encounter Monitor
 */
export function StartopiaEncounterMonitor({
  missionId,
  stepIndex,
  totalSteps,
  isHazard = false,
}: StartopiaEncounterProps) {
  return (
    <View style={styles.monitorContainer}>
      <Svg width="100%" height={160} viewBox="0 0 320 160">
        {/* Background CRT Scanlines & Grid */}
        <Rect x="0" y="0" width="320" height="160" fill={COLORS.cardInner} rx="8" />
        
        {/* Radar Circular Grids */}
        <Circle cx="160" cy="80" r="70" stroke={COLORS.slotBorder} strokeWidth="1" strokeDasharray="4,4" fill="none" />
        <Circle cx="160" cy="80" r="45" stroke={COLORS.border} strokeWidth="1" fill="none" />
        <Circle cx="160" cy="80" r="20" stroke={COLORS.slotBorder} strokeWidth="1" fill="none" />
        <Line x1="160" y1="5" x2="160" y2="155" stroke={COLORS.slotBorder} strokeWidth="1" />
        <Line x1="10" y1="80" x2="310" y2="80" stroke={COLORS.slotBorder} strokeWidth="1" />

        {/* Outer Corner Frame Brackets */}
        <Path d="M 8 20 L 8 8 L 20 8" stroke={COLORS.gold} strokeWidth="2" fill="none" />
        <Path d="M 300 8 L 312 8 L 312 20" stroke={COLORS.gold} strokeWidth="2" fill="none" />
        <Path d="M 8 140 L 8 152 L 20 152" stroke={COLORS.gold} strokeWidth="2" fill="none" />
        <Path d="M 300 152 L 312 152 L 312 140" stroke={COLORS.gold} strokeWidth="2" fill="none" />

        {/* Dynamic Vector Encounter Artwork by Mission Type */}
        {missionId === 'set_course' && (
          <G>
            {/* Orbital Star Chart & Trajectory Vector Curves */}
            <Circle cx="80" cy="70" r="14" stroke="#FAFAFA" strokeWidth="2" fill="#121215" />
            <Circle cx="240" cy="90" r="8" stroke="#A1A1AA" strokeWidth="1.5" fill="#18181B" />
            {/* Trajectory curve */}
            <Path d="M 80 70 Q 160 20 240 90" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="6,4" fill="none" />
            {/* Ship Indicator */}
            <Polygon points="155,42 165,46 155,50 158,46" fill="#FAFAFA" />
            {/* Reticle Lock */}
            <Circle cx="240" cy="90" r="16" stroke="#FAFAFA" strokeWidth="1" fill="none" />
            <Line x1="240" y1="70" x2="240" y2="76" stroke="#FAFAFA" strokeWidth="2" />
            <Line x1="240" y1="104" x2="240" y2="110" stroke="#FAFAFA" strokeWidth="2" />
            <Line x1="220" y1="90" x2="226" y2="90" stroke="#FAFAFA" strokeWidth="2" />
            <Line x1="254" y1="90" x2="260" y2="90" stroke="#FAFAFA" strokeWidth="2" />
          </G>
        )}

        {missionId === 'standard_attack' && (
          <G>
            {/* Wireframe Pirate Cruiser with Hex Shields & Target Brackets */}
            {/* Hexagon Shield */}
            <Polygon points="160,25 210,50 210,110 160,135 110,110 110,50" stroke="#52525B" strokeWidth="1" strokeDasharray="4,3" fill="none" />
            {/* Enemy Ship Hull */}
            <Polygon points="160,35 190,80 180,115 160,105 140,115 130,80" stroke="#FAFAFA" strokeWidth="2" fill="#121215" />
            <Line x1="160" y1="35" x2="160" y2="105" stroke="#A1A1AA" strokeWidth="1" />
            <Line x1="145" y1="80" x2="175" y2="80" stroke="#A1A1AA" strokeWidth="1" />
            {/* Cannon Wings */}
            <Line x1="130" y1="80" x2="115" y2="95" stroke="#FAFAFA" strokeWidth="2" />
            <Line x1="190" y1="80" x2="205" y2="95" stroke="#FAFAFA" strokeWidth="2" />
            {/* Lock On Reticle */}
            <Rect x="135" y="55" width="50" height="50" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="8,8" fill="none" />
            <Circle cx="160" cy="80" r="3" fill="#FFFFFF" />
          </G>
        )}

        {missionId === 'data_run' && (
          <G>
            {/* Derelict Research Station & Scanner Wave Rings */}
            <Rect x="145" y="65" width="30" height="30" stroke="#FAFAFA" strokeWidth="2" fill="#18181B" />
            {/* Solar Panels */}
            <Rect x="100" y="73" width="40" height="14" stroke="#A1A1AA" strokeWidth="1.5" fill="#121215" />
            <Rect x="180" y="73" width="40" height="14" stroke="#A1A1AA" strokeWidth="1.5" fill="#121215" />
            <Line x1="120" y1="73" x2="120" y2="87" stroke="#52525B" strokeWidth="1" />
            <Line x1="200" y1="73" x2="200" y2="87" stroke="#52525B" strokeWidth="1" />
            {/* Scanner Wave Arcs */}
            <Path d="M 130 50 A 40 40 0 0 1 190 50" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="3,3" fill="none" />
            <Path d="M 115 35 A 60 60 0 0 1 205 35" stroke="#FFFFFF" strokeWidth="1" strokeDasharray="4,4" fill="none" />
            {/* Asteroid debris */}
            <Polygon points="70,40 80,45 75,55 65,50" stroke="#52525B" strokeWidth="1" fill="#121215" />
            <Polygon points="250,110 262,114 256,125 244,120" stroke="#52525B" strokeWidth="1" fill="#121215" />
          </G>
        )}

        {missionId === 'bug_hunt' && (
          <G>
            {/* Xenoid / Biohazard Organism Inside Containment Grid */}
            <Circle cx="160" cy="80" r="35" stroke="#52525B" strokeWidth="1.5" strokeDasharray="5,3" fill="none" />
            {/* Bug Silhouette */}
            <Circle cx="160" cy="72" r="14" fill="#FAFAFA" />
            <Circle cx="160" cy="94" r="18" fill="#FAFAFA" />
            {/* Mandibles / Legs */}
            <Path d="M 152 64 Q 140 55 138 45" stroke="#FFFFFF" strokeWidth="2" fill="none" />
            <Path d="M 168 64 Q 180 55 182 45" stroke="#FFFFFF" strokeWidth="2" fill="none" />
            <Path d="M 148 76 Q 128 72 120 65" stroke="#FAFAFA" strokeWidth="2" fill="none" />
            <Path d="M 172 76 Q 192 72 200 65" stroke="#FAFAFA" strokeWidth="2" fill="none" />
            <Path d="M 146 94 Q 124 98 116 112" stroke="#FAFAFA" strokeWidth="2" fill="none" />
            <Path d="M 174 94 Q 196 98 204 112" stroke="#FAFAFA" strokeWidth="2" fill="none" />
            {/* Bio Target Reticle */}
            <Circle cx="160" cy="80" r="48" stroke="#FFFFFF" strokeWidth="1" strokeDasharray="10,6" fill="none" />
          </G>
        )}

        {missionId === 'salvage_run' && (
          <G>
            {/* Derelict Cargo Capsule with Tractor Beams */}
            <Polygon points="140,55 180,55 195,85 180,115 140,115 125,85" stroke="#FAFAFA" strokeWidth="2" fill="#121215" />
            <Rect x="148" y="70" width="24" height="30" stroke="#A1A1AA" strokeWidth="1.5" fill="#18181B" />
            {/* Magnetic Tractor Beams */}
            <Line x1="160" y1="15" x2="135" y2="55" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="4,4" />
            <Line x1="160" y1="15" x2="160" y2="55" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="4,4" />
            <Line x1="160" y1="15" x2="185" y2="55" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="4,4" />
            <Polygon points="156,12 164,12 160,20" fill="#FFFFFF" />
          </G>
        )}

        {missionId === 'solar_impact' && (
          <G>
            {/* Expanding Solar Corona & Radiation Waves */}
            <Circle cx="40" cy="80" r="32" fill="#FAFAFA" />
            {/* Corona Magnetic Arcs */}
            <Path d="M 72 60 Q 120 70 72 100" stroke="#FFFFFF" strokeWidth="2" fill="none" />
            <Path d="M 68 40 Q 140 60 70 120" stroke="#A1A1AA" strokeWidth="1.5" strokeDasharray="4,4" fill="none" />
            <Path d="M 60 20 Q 180 80 60 140" stroke="#52525B" strokeWidth="1" fill="none" />
            {/* Ship Deflector Shield facing Flare */}
            <Path d="M 230 45 Q 215 80 230 115" stroke="#FFFFFF" strokeWidth="3" fill="none" />
            <Polygon points="245,72 260,80 245,88 248,80" fill="#FAFAFA" />
            <Line x1="230" y1="80" x2="245" y2="80" stroke="#A1A1AA" strokeWidth="1" />
          </G>
        )}

        {missionId === 'ancient_temple' && (
          <G>
            {/* Alien Obelisk Monolith with Geometric Rune Waves */}
            <Polygon points="160,28 178,135 142,135" stroke="#FAFAFA" strokeWidth="2" fill="#121215" />
            {/* Monolith floating crystal tip */}
            <Polygon points="160,16 168,26 152,26" fill="#FFFFFF" />
            {/* Glowing Glyphs on Obelisk */}
            <Line x1="152" y1="50" x2="168" y2="50" stroke="#FAFAFA" strokeWidth="1.5" />
            <Line x1="160" y1="50" x2="160" y2="65" stroke="#FAFAFA" strokeWidth="1.5" />
            <Circle cx="160" cy="80" r="4" stroke="#FAFAFA" strokeWidth="1" fill="none" />
            <Line x1="150" y1="100" x2="170" y2="100" stroke="#FAFAFA" strokeWidth="1.5" />
            <Line x1="155" y1="115" x2="165" y2="115" stroke="#FAFAFA" strokeWidth="1.5" />
            {/* Resonating Frequency Waves */}
            <Circle cx="160" cy="20" r="18" stroke="#52525B" strokeWidth="1" strokeDasharray="4,4" fill="none" />
            <Circle cx="160" cy="20" r="32" stroke="#27272A" strokeWidth="1" fill="none" />
          </G>
        )}

        {missionId === 'cryonite_crisis' && (
          <G>
            {/* Cryonite Boss Monolith & Sharp Polygonal Spikes */}
            <Polygon points="160,25 185,75 160,135 135,75" stroke="#FFFFFF" strokeWidth="2" fill="#18181B" />
            <Polygon points="160,25 170,75 160,135 150,75" stroke="#A1A1AA" strokeWidth="1" fill="#121215" />
            {/* Surrounding Crystal Shards */}
            <Polygon points="105,45 120,70 110,95" stroke="#FAFAFA" strokeWidth="1.5" fill="#121215" />
            <Polygon points="215,45 200,70 210,95" stroke="#FAFAFA" strokeWidth="1.5" fill="#121215" />
            <Polygon points="120,105 135,130 115,135" stroke="#A1A1AA" strokeWidth="1.5" fill="#121215" />
            <Polygon points="200,105 185,130 205,135" stroke="#A1A1AA" strokeWidth="1.5" fill="#121215" />
          </G>
        )}

        {/* Hazard Alarm Overlay */}
        {isHazard && (
          <G>
            <Rect x="4" y="4" width="312" height="152" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="8,6" fill="none" opacity={0.8} />
          </G>
        )}
      </Svg>
    </View>
  );
}

/**
 * Custom Monochrome SVG Icon for All 12 Star Tools
 */
export function StartopiaToolIcon({
  toolId,
  size = 20,
  color = COLORS.gold,
}: {
  toolId: string;
  size?: number;
  color?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* 1. Tactical Drone (DRN) - Quad-rotor recon drone */}
      {toolId === 'drone' && (
        <G stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Circle cx="12" cy="12" r="3" fill={color} />
          {/* 4 Rotors */}
          <Line x1="9.5" y1="9.5" x2="5" y2="5" />
          <Line x1="14.5" y1="9.5" x2="19" y2="5" />
          <Line x1="9.5" y1="14.5" x2="5" y2="19" />
          <Line x1="14.5" y1="14.5" x2="19" y2="19" />
          <Circle cx="5" cy="5" r="2.5" />
          <Circle cx="19" cy="5" r="2.5" />
          <Circle cx="5" cy="19" r="2.5" />
          <Circle cx="19" cy="19" r="2.5" />
        </G>
      )}

      {/* 2. HyperShields (SHD) - Hexagonal energy barrier shield */}
      {toolId === 'shield' && (
        <G stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Polygon points="12,2 21,7 21,17 12,22 3,17 3,7" />
          <Polygon points="12,6 18,9.5 18,14.5 12,18 6,14.5 6,9.5" />
          <Circle cx="12" cy="12" r="2" fill={color} />
        </G>
      )}

      {/* 3. Teleporter Charge (TEL) - Matter-beam rings & transporter column */}
      {toolId === 'teleport' && (
        <G stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Line x1="4" y1="20" x2="20" y2="20" strokeWidth="2" />
          <Line x1="6" y1="4" x2="18" y2="4" strokeWidth="2" />
          {/* Vertical teleport beams */}
          <Line x1="8" y1="7" x2="8" y2="17" strokeDasharray="2,2" />
          <Line x1="12" y1="6" x2="12" y2="18" />
          <Line x1="16" y1="7" x2="16" y2="17" strokeDasharray="2,2" />
          {/* Expanding pulse rings */}
          <Circle cx="12" cy="12" r="5" strokeDasharray="3,3" />
        </G>
      )}

      {/* 4. Quadriscanner (SCN) - 4-quadrant radar crosshair sweep */}
      {toolId === 'scanner' && (
        <G stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Circle cx="12" cy="12" r="9" />
          <Circle cx="12" cy="12" r="4" />
          <Line x1="12" y1="2" x2="12" y2="22" />
          <Line x1="2" y1="12" x2="22" y2="12" />
          {/* Radar blip */}
          <Circle cx="16" cy="8" r="1.5" fill={color} />
        </G>
      )}

      {/* 5. Gigablaster (BLS) - Heavy sci-fi plasma rifle / laser emitter */}
      {toolId === 'blaster' && (
        <G stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Rect x="3" y="10" width="13" height="5" rx="1" />
          <Line x1="16" y1="11" x2="21" y2="11" />
          <Line x1="16" y1="14" x2="21" y2="14" />
          <Path d="M 6 15 L 6 19 L 9 17 L 9 15" fill={color} />
          <Rect x="7" y="7" width="5" height="3" />
          <Circle cx="10" cy="12.5" r="1" fill={color} />
        </G>
      )}

      {/* 6. Growton Torpedo (TRP) - Warhead missile with delta fins */}
      {toolId === 'torpedo' && (
        <G stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Path d="M 12 2 C 9 6 9 14 9 17 L 15 17 C 15 14 15 6 12 2 Z" fill="none" />
          <Polygon points="9,14 4,18 9,18" />
          <Polygon points="15,14 20,18 15,18" />
          <Line x1="12" y1="17" x2="12" y2="22" strokeDasharray="2,2" />
          <Circle cx="12" cy="8" r="1.5" fill={color} />
        </G>
      )}

      {/* 7. Galactibolt (BLT) - Mechanical wrench + lightning repair bolt */}
      {toolId === 'galactibolt' && (
        <G stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          {/* Lightning bolt */}
          <Polygon points="13,2 6,13 11,13 9,22 18,9 13,9" fill={color} stroke={color} />
        </G>
      )}

      {/* 8. Space Meds (MED) - Medical cross inside cryo capsule */}
      {toolId === 'meds' && (
        <G stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Rect x="5" y="4" width="14" height="16" rx="7" />
          <Line x1="5" y1="12" x2="19" y2="12" strokeWidth="1.5" />
          {/* Medical Cross */}
          <Path d="M 12 7 L 12 11 M 10 9 L 14 9" strokeWidth="2" stroke={color} />
        </G>
      )}

      {/* 9. AI Brain (AI) - Cybernetic neural brain node */}
      {toolId === 'aibrain' && (
        <G stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Path d="M 9.5 4 C 6 4 4 7 4 10 C 4 14 6 16 7 19 L 10 19 L 10 16" />
          <Path d="M 14.5 4 C 18 4 20 7 20 10 C 20 14 18 16 17 19 L 14 19 L 14 16" />
          <Line x1="12" y1="4" x2="12" y2="20" />
          <Circle cx="8" cy="9" r="1.5" fill={color} />
          <Circle cx="16" cy="9" r="1.5" fill={color} />
          <Circle cx="8" cy="14" r="1.5" fill={color} />
          <Circle cx="16" cy="14" r="1.5" fill={color} />
        </G>
      )}

      {/* 10. Cyborg Diplomat (DIP) - Android visor bust / transmission arcs */}
      {toolId === 'diplomat' && (
        <G stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Circle cx="12" cy="7" r="4" />
          <Rect x="8" y="6" width="8" height="2.5" rx="1" fill={color} />
          <Path d="M 5 21 C 5 16 8 14 12 14 C 16 14 19 16 19 21" />
          {/* Diplomacy waves */}
          <Path d="M 19 6 A 6 6 0 0 1 19 12" strokeWidth="1.5" />
          <Path d="M 22 4 A 9 9 0 0 1 22 14" strokeWidth="1.5" strokeDasharray="2,2" />
        </G>
      )}

      {/* 11. Star Supplies (SUP) - Isometric cargo crate with star */}
      {toolId === 'supplies' && (
        <G stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Polygon points="12,2 21,7 12,12 3,7" />
          <Polygon points="3,7 12,12 12,22 3,17" />
          <Polygon points="21,7 12,12 12,22 21,17" />
          <Circle cx="12" cy="7" r="1.5" fill={color} />
        </G>
      )}

      {/* 12. Stellar Docs (DOC) - Encrypted star-chart datapad */}
      {toolId === 'docs' && (
        <G stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Rect x="4" y="3" width="16" height="18" rx="2" />
          <Line x1="8" y1="7" x2="16" y2="7" />
          <Line x1="8" y1="11" x2="16" y2="11" />
          <Line x1="8" y1="15" x2="13" y2="15" />
          <Polygon points="16,14 18,17 14,17" fill={color} />
        </G>
      )}
    </Svg>
  );
}

/**
 * Surgery ECG Waveform & Real-Time Patient Anatomy Monitor
 */
export function SurgeryMedicalMonitor({
  vitals,
}: {
  vitals: PatientVitals;
}) {
  const isHeartStopped = vitals.hasHeartStopped || vitals.pulse === 'Extremely Slow';

  return (
    <View style={styles.monitorContainer}>
      <Svg width="100%" height={170} viewBox="0 0 320 170">
        {/* Dark Medical Terminal Background */}
        <Rect x="0" y="0" width="320" height="170" fill={COLORS.cardInner} rx="8" />

        {/* ECG Grid Pattern */}
        <Line x1="10" y1="20" x2="310" y2="20" stroke={COLORS.slotBorder} strokeWidth="1" />
        <Line x1="10" y1="40" x2="310" y2="40" stroke={COLORS.slotBorder} strokeWidth="1" />
        <Line x1="10" y1="60" x2="310" y2="60" stroke={COLORS.slotBorder} strokeWidth="1" />
        <Line x1="70" y1="5" x2="70" y2="75" stroke={COLORS.slotBorder} strokeWidth="1" />
        <Line x1="130" y1="5" x2="130" y2="75" stroke={COLORS.slotBorder} strokeWidth="1" />
        <Line x1="190" y1="5" x2="190" y2="75" stroke={COLORS.slotBorder} strokeWidth="1" />
        <Line x1="250" y1="5" x2="250" y2="75" stroke={COLORS.slotBorder} strokeWidth="1" />

        {/* ECG Waveform Path */}
        {isHeartStopped ? (
          // Flatline
          <G>
            <Path
              d="M 10 40 L 90 40 Q 95 38 100 40 L 170 40 Q 175 42 180 40 L 310 40"
              stroke={COLORS.danger}
              strokeWidth="2"
              fill="none"
            />
            {/* Flashing Alert Badge */}
            <Rect x="180" y="10" width="130" height="20" fill={COLORS.danger} rx="4" />
          </G>
        ) : vitals.pulse === 'Extremely Rapid' || vitals.pulse === 'Rapid' ? (
          // Tachycardia Spikes
          <Path
            d="M 10 40 L 30 40 L 35 34 L 40 46 L 45 15 L 50 55 L 55 40 L 70 40 L 85 40 L 90 34 L 95 46 L 100 15 L 105 55 L 110 40 L 125 40 L 140 40 L 145 34 L 150 46 L 155 15 L 160 55 L 165 40 L 180 40 L 195 40 L 200 34 L 205 46 L 210 15 L 215 55 L 220 40 L 240 40 L 255 40 L 260 34 L 265 46 L 270 15 L 275 55 L 280 40 L 310 40"
            stroke={COLORS.goldActive}
            strokeWidth="2"
            fill="none"
          />
        ) : (
          // Normal Clean P-Q-R-S-T rhythm
          <Path
            d="M 10 40 L 45 40 L 52 35 L 58 45 L 65 12 L 72 60 L 78 40 L 88 36 L 98 40 L 140 40 L 147 35 L 153 45 L 160 12 L 167 60 L 173 40 L 183 36 L 193 40 L 235 40 L 242 35 L 248 45 L 255 12 L 262 60 L 268 40 L 278 36 L 288 40 L 310 40"
            stroke={COLORS.accentGreen}
            strokeWidth="2"
            fill="none"
          />
        )}

        {/* Divider */}
        <Line x1="10" y1="75" x2="310" y2="75" stroke={COLORS.slotBorder} strokeWidth="1" />

        {/* Patient Anatomy Diagram (Torso & Ribcage Wireframe) */}
        <G transform="translate(40, 80)">
          {/* Torso Outline */}
          <Path
            d="M 20 5 C 40 0 80 0 100 5 C 110 20 105 50 95 75 C 80 80 40 80 25 75 C 15 50 10 20 20 5 Z"
            stroke={COLORS.borderStrong}
            strokeWidth="1.5"
            fill={COLORS.card}
          />
          {/* Neck */}
          <Path d="M 48 5 L 48 0 L 72 0 L 72 5" stroke={COLORS.borderStrong} strokeWidth="1.5" fill="none" />
          
          {/* Ribs (Left & Right) */}
          <Path d="M 35 22 Q 60 26 58 36" stroke={COLORS.border} strokeWidth="1.5" fill="none" />
          <Path d="M 85 22 Q 60 26 62 36" stroke={COLORS.border} strokeWidth="1.5" fill="none" />
          <Path d="M 32 34 Q 60 38 58 48" stroke={COLORS.border} strokeWidth="1.5" fill="none" />
          <Path d="M 88 34 Q 60 38 62 48" stroke={COLORS.border} strokeWidth="1.5" fill="none" />
          <Path d="M 30 46 Q 60 50 58 60" stroke={COLORS.border} strokeWidth="1.5" fill="none" />
          <Path d="M 90 46 Q 60 50 62 60" stroke={COLORS.border} strokeWidth="1.5" fill="none" />

          {/* Bone Indicators */}
          {vitals.shatteredBones > 0 ? (
            // Shattered bone fragments
            <G>
              <Polygon points="75,40 82,36 86,44 78,48" stroke={COLORS.gold} strokeWidth="1.5" fill={COLORS.gold} />
              <Polygon points="88,46 95,42 98,52 90,54" stroke={COLORS.gold} strokeWidth="1.5" fill={COLORS.gold} />
              <Polygon points="80,52 86,50 84,60 77,58" stroke={COLORS.gold} strokeWidth="1.5" fill={COLORS.gold} />
            </G>
          ) : vitals.brokenBones > 0 ? (
            // Broken jagged fracture line
            <G>
              <Polyline points="74,38 82,45 76,52 86,58" stroke={COLORS.gold} strokeWidth="2.5" fill="none" />
            </G>
          ) : (
            // Normal intact spine
            <Line x1="60" y1="15" x2="60" y2="70" stroke={COLORS.textDim} strokeWidth="2" strokeDasharray="4,2" />
          )}

          {/* Incision Visual Marks (0 to 6) */}
          {vitals.incisions > 0 && (
            <G>
              {Array.from({ length: vitals.incisions }).map((_, i) => (
                <Line
                  key={i}
                  x1={45 + i * 6}
                  y1={24 + (i % 2) * 8}
                  x2={45 + i * 6}
                  y2={38 + (i % 2) * 8}
                  stroke={COLORS.danger}
                  strokeWidth="2.5"
                />
              ))}
            </G>
          )}
        </G>

        {/* Anatomical Status Legend Box */}
        <G transform="translate(180, 85)">
          <Rect x="0" y="0" width="130" height="75" fill={COLORS.card} rx="6" stroke={COLORS.slotBorder} strokeWidth="1" />
          <Circle cx="12" cy="18" r="4" fill={vitals.incisions > 0 ? COLORS.danger : COLORS.borderStrong} />
          {/* Legend dots */}
          <Circle cx="12" cy="38" r="4" fill={vitals.shatteredBones > 0 || vitals.brokenBones > 0 ? COLORS.gold : COLORS.borderStrong} />
          <Circle cx="12" cy="58" r="4" fill={vitals.bleeding > 0 ? COLORS.danger : COLORS.borderStrong} />
        </G>

        {/* Blood / Obscuring Visibility Splatter Overlay */}
        {vitals.isHardToSee && (
          <G>
            <Rect x="5" y="5" width="310" height="160" fill={COLORS.bg} opacity={0.6} />
            <Path d="M 60 50 Q 80 30 110 40 Q 130 70 90 90 Z" fill="#FFFFFF" opacity={0.3} />
            <Path d="M 210 60 Q 230 40 250 65 Q 240 100 200 90 Z" fill="#FFFFFF" opacity={0.3} />
            <Circle cx="140" cy="110" r="16" fill="#FFFFFF" opacity={0.25} />
            <Circle cx="180" cy="130" r="12" fill="#FFFFFF" opacity={0.25} />
          </G>
        )}
      </Svg>
    </View>
  );
}

/**
 * Custom Monochrome SVG Icon for All 13 Surgical Tools
 */
export function SurgeryToolIcon({
  toolId,
  size = 20,
  color = COLORS.gold,
}: {
  toolId: string;
  size?: number;
  color?: string;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* 1. Sponge: Porous gauze pad with moisture lines */}
      {toolId === 'sponge' && (
        <G stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Rect x="4" y="5" width="16" height="14" rx="3" />
          <Circle cx="8" cy="9" r="1" fill={color} />
          <Circle cx="12" cy="12" r="1" fill={color} />
          <Circle cx="16" cy="9" r="1" fill={color} />
          <Circle cx="8" cy="15" r="1" fill={color} />
          <Circle cx="16" cy="15" r="1" fill={color} />
        </G>
      )}

      {/* 2. Scalpel: Precision surgical blade with handle */}
      {toolId === 'scalpel' && (
        <G stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Path d="M 3 21 L 13 11 L 11 9 L 1 19 Z" fill={color} />
          <Path d="M 13 11 L 22 2 C 22 2 23 8 18 10 L 15 13 Z" fill="none" strokeWidth="1.8" />
        </G>
      )}

      {/* 3. Stitches: Curved suture needle with thread loop */}
      {toolId === 'stitches' && (
        <G stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Path d="M 4 19 C 14 19 20 13 20 4" />
          <Line x1="18" y1="4" x2="22" y2="4" strokeWidth="2.5" />
          <Path d="M 4 19 Q 2 22 5 21 Q 8 20 6 17" strokeDasharray="2,2" />
        </G>
      )}

      {/* 4. Antibiotics: Dual-tone capsule pill */}
      {toolId === 'antibiotics' && (
        <G stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Rect x="4" y="6" width="16" height="12" rx="6" />
          <Line x1="12" y1="6" x2="12" y2="18" strokeWidth="2" />
          <Circle cx="8" cy="12" r="1" fill={color} />
          <Circle cx="16" cy="10" r="1" fill={color} />
          <Circle cx="15" cy="14" r="1" fill={color} />
        </G>
      )}

      {/* 5. Antiseptic: Spray dispenser bottle with fine mist */}
      {toolId === 'antiseptic' && (
        <G stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Rect x="6" y="10" width="12" height="12" rx="2" />
          <Path d="M 9 10 L 9 6 L 15 6 L 15 10" />
          <Line x1="7" y1="4" x2="15" y2="4" strokeWidth="2" />
          {/* Spray mist droplets */}
          <Circle cx="3" cy="4" r="1" fill={color} />
          <Circle cx="4" cy="7" r="1" fill={color} />
          <Circle cx="2" cy="9" r="1" fill={color} />
        </G>
      )}

      {/* 6. Anesthetic: Inhaler gas mask with vaporizer tube */}
      {toolId === 'anesthetic' && (
        <G stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Path d="M 6 12 C 6 6 18 6 18 12 L 19 18 C 19 20 16 21 12 21 C 8 21 5 20 5 18 Z" />
          <Line x1="12" y1="12" x2="12" y2="17" />
          <Path d="M 12 2 Q 15 4 12 6" />
        </G>
      )}

      {/* 7. Lab Kit: Clinical optical microscope & test tube */}
      {toolId === 'labkit' && (
        <G stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Line x1="6" y1="21" x2="18" y2="21" strokeWidth="2" />
          <Line x1="15" y1="21" x2="15" y2="14" />
          <Path d="M 15 14 C 15 10 12 8 8 8" />
          <Rect x="5" y="4" width="6" height="10" rx="1" transform="rotate(-30 8 9)" />
          <Circle cx="8" cy="18" r="2.5" />
        </G>
      )}

      {/* 8. Ultrasound: Sonar transducer wand & radiating waves */}
      {toolId === 'ultrasound' && (
        <G stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Rect x="4" y="6" width="6" height="12" rx="2" />
          <Line x1="10" y1="12" x2="14" y2="12" strokeWidth="2" />
          <Path d="M 15 8 A 6 6 0 0 1 15 16" />
          <Path d="M 19 5 A 11 11 0 0 1 19 19" strokeDasharray="3,2" />
        </G>
      )}

      {/* 9. Surgical Pins: Titanium cross-slotted orthopaedic bone pins */}
      {toolId === 'pins' && (
        <G stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Line x1="7" y1="3" x2="7" y2="21" strokeWidth="2" />
          <Line x1="4" y1="5" x2="10" y2="5" strokeWidth="2" />
          <Line x1="17" y1="3" x2="17" y2="21" strokeWidth="2" />
          <Line x1="14" y1="5" x2="20" y2="5" strokeWidth="2" />
        </G>
      )}

      {/* 10. Splint: Anatomical limb brace with support struts */}
      {toolId === 'splint' && (
        <G stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Rect x="5" y="3" width="14" height="18" rx="2" />
          <Line x1="5" y1="7" x2="19" y2="7" strokeWidth="2" />
          <Line x1="5" y1="12" x2="19" y2="12" strokeWidth="2" />
          <Line x1="5" y1="17" x2="19" y2="17" strokeWidth="2" />
        </G>
      )}

      {/* 11. Transfusion: Hanging IV blood bag with volume lines */}
      {toolId === 'transfusion' && (
        <G stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Line x1="8" y1="2" x2="16" y2="2" strokeWidth="2" />
          <Rect x="6" y="5" width="12" height="14" rx="3" />
          <Line x1="9" y1="9" x2="13" y2="9" />
          <Line x1="9" y1="12" x2="15" y2="12" />
          <Line x1="9" y1="15" x2="12" y2="15" />
          <Line x1="12" y1="19" x2="12" y2="23" strokeWidth="2" />
        </G>
      )}

      {/* 12. Defibrillator: Dual cardiac shock paddles with high-voltage bolt */}
      {toolId === 'defibrillator' && (
        <G stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Rect x="3" y="10" width="7" height="10" rx="1" />
          <Line x1="6.5" y1="4" x2="6.5" y2="10" strokeWidth="2.5" />
          <Rect x="14" y="10" width="7" height="10" rx="1" />
          <Line x1="17.5" y1="4" x2="17.5" y2="10" strokeWidth="2.5" />
          {/* Lightning Zap */}
          <Polygon points="12,6 9,12 12,12 10,17 15,10 12,10" fill={color} />
        </G>
      )}

      {/* 13. Clamp: Hemostatic arterial scissor clamp with ratchet loops */}
      {toolId === 'clamp' && (
        <G stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Circle cx="7" cy="18" r="3" />
          <Circle cx="17" cy="18" r="3" />
          <Line x1="9" y1="16" x2="15" y2="7" />
          <Line x1="15" y1="16" x2="9" y2="7" />
          <Line x1="9" y1="7" x2="8" y2="3" strokeWidth="2.5" />
          <Line x1="15" y1="7" x2="16" y2="3" strokeWidth="2.5" />
        </G>
      )}

      {/* 14. Fix It: Precision surgical repair wrench & gear */}
      {toolId === 'fix_it' && (
        <G stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <Path d="M 14.7 6.3 A 4.5 4.5 0 0 0 8 13 L 3 18 L 6 21 L 11 16 A 4.5 4.5 0 0 0 17.7 9.3 Z" />
          <Circle cx="16" cy="8" r="1.5" fill={color} />
        </G>
      )}
    </Svg>
  );
}

const styles = StyleSheet.create({
  monitorContainer: {
    width: '100%',
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: COLORS.border,
    borderTopColor: COLORS.dialogBorderTopLeft,
    borderLeftColor: COLORS.dialogBorderTopLeft,
    borderBottomColor: COLORS.dialogBorderBottomRight,
    borderRightColor: COLORS.dialogBorderBottomRight,
    backgroundColor: COLORS.cardInner,
    marginBottom: 10,
  },
});
