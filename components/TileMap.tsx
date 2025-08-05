import React, { useState, useRef, useEffect } from 'react';
import { Alliance, Castle, GameAction } from '../types';
import { ALLIANCE_DATA, CENTRAL_TOWER_POS, CENTRAL_TOWER_SIZE, MAP_HEIGHT, MAP_WIDTH, TILE_SIZE_PX, CASTLE_SIZE, CENTRAL_TOWER_ID } from '../constants';
import HealthBar from './HealthBar';

// --- EPIC, HIGH-DETAIL ALLIANCE CASTLE SVGS ---
const FfsCastleIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 120 120" className={className} xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="ffs-shell-grad" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop offset="0%" stopColor="#f0f9ff" />
                <stop offset="100%" stopColor="#a5f3fc" />
            </linearGradient>
            <radialGradient id="ffs-orb-grad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="white" />
                <stop offset="80%" stopColor="#67e8f9" />
                <stop offset="100%" stopColor="#0891b2" />
            </radialGradient>
            <filter id="ffs-mystic-glow">
                <feDropShadow dx="0" dy="3" stdDeviation="6" floodColor="#22d3ee" floodOpacity="0.8">
                    <animate attributeName="stdDeviation" values="6;7;6" dur="3.5s" repeatCount="indefinite" />
                </feDropShadow>
            </filter>
            <symbol id="ffs-water-rune">
                <path d="M-5 -10 L 5 -10 M0 -10 L 0 10 M-5 0 L 5 0 M-5 10 L 0 0 L 5 10" stroke="white" strokeWidth="1.5" fill="none" />
            </symbol>
            <symbol id="ffs-water-cascade">
                 <path d="M0 0 C 5 15, -5 30, 0 45" fill="none" stroke="url(#ffs-orb-grad)" strokeWidth="2">
                     <animate attributeName="d" values="M0 0 C 5 15, -5 30, 0 45; M0 0 C -5 15, 5 30, 0 45; M0 0 C 5 15, -5 30, 0 45" dur="3s" repeatCount="indefinite"/>
                 </path>
            </symbol>
        </defs>
        <g filter="url(#ffs-mystic-glow)">
            <ellipse cx="60" cy="105" rx="55" ry="15" fill="#0891b2" opacity="0.7"/>
            <g opacity="0.5">
                <use href="#ffs-water-rune" x="40" y="105" transform="scale(0.5)">
                    <animate attributeName="opacity" values="0;0.5;0" dur="6s" repeatCount="indefinite" begin="0s" />
                </use>
                <use href="#ffs-water-rune" x="80" y="105" transform="scale(0.6)">
                     <animate attributeName="opacity" values="0;0.5;0" dur="6s" repeatCount="indefinite" begin="2s" />
                </use>
            </g>
            <path d="M60 110 C 10 110, 20 60, 40 40 C 50 60, 55 80, 60 85 C 65 80, 70 60, 80 40 C 100 60, 110 110, 60 110 Z" fill="url(#ffs-shell-grad)" />
            <path d="M60 105 C 30 105, 40 70, 50 50 C 55 65, 58 85, 60 90 C 62 85, 65 65, 70 50 C 80 70, 90 105, 60 105 Z" fill="#e0f2fe" />
            <g transform="translate(60, 55)">
                <circle cx="0" cy="0" r="15" fill="url(#ffs-orb-grad)">
                     <animate attributeName="r" values="15;16;15" dur="3.5s" repeatCount="indefinite" />
                </circle>
                <circle cx="0" cy="0" r="13" fill="none" stroke="white" strokeWidth="1" strokeOpacity="0.8">
                     <animate attributeName="stroke-dasharray" values="4 8; 8 4; 4 8" dur="4s" repeatCount="indefinite"/>
                </circle>
            </g>
            <g>
                <use href="#ffs-water-cascade" x="50" y="55">
                     <animateMotion path="M0 0 L -5 45" dur="2s" repeatCount="indefinite" begin="0s"/>
                     <animate attributeName="opacity" values="1;0" dur="2s" repeatCount="indefinite" />
                </use>
                 <use href="#ffs-water-cascade" x="70" y="55">
                     <animateMotion path="M0 0 L 5 45" dur="2.2s" repeatCount="indefinite" begin="0.5s"/>
                      <animate attributeName="opacity" values="1;0" dur="2.2s" repeatCount="indefinite" />
                </use>
                 <use href="#ffs-water-cascade" x="60" y="55">
                     <animateMotion path="M0 0 L 0 48" dur="1.8s" repeatCount="indefinite" begin="1s"/>
                      <animate attributeName="opacity" values="1;0" dur="1.8s" repeatCount="indefinite" />
                </use>
            </g>
        </g>
    </svg>
);
const DkCastleIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 120 120" className={className} xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="dk-lava-grad" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="40%" stopColor="#f97316" />
                <stop offset="100%" stopColor="#991b1b" />
            </linearGradient>
            <filter id="dk-epic-glow">
                <feDropShadow dx="0" dy="5" stdDeviation="8" floodColor="#ea580c" floodOpacity="0.9">
                    <animate attributeName="flood-opacity" values="0.9;0.7;0.9" dur="2.5s" repeatCount="indefinite" />
                </feDropShadow>
            </filter>
            <filter id="dk-heat-haze">
                <feTurbulence type="fractalNoise" baseFrequency="0.1 0.5" numOctaves="1" result="turbulence">
                     <animate attributeName="baseFrequency" values="0.1 0.5; 0.1 0.55; 0.1 0.5" dur="1s" repeatCount="indefinite" />
                </feTurbulence>
                <feDisplacementMap in="SourceGraphic" in2="turbulence" scale="2" />
            </filter>
             <symbol id="dk-ember-particle">
                 <circle cx="0" cy="0" r="1.5" fill="#fef08a">
                     <animateTransform attributeName="transform" type="translate" values="0 0; 5 -60; 3 -120" dur="4s" repeatCount="indefinite"/>
                     <animate attributeName="opacity" values="1;1;0" dur="4s" repeatCount="indefinite"/>
                 </circle>
            </symbol>
        </defs>
        <g filter="url(#dk-epic-glow)">
            <g filter="url(#dk-heat-haze)">
                 <ellipse cx="60" cy="110" rx="60" ry="20" fill="url(#dk-lava-grad)" />
                 <path d="M0 110 C 20 100, 40 120, 60 110 S 100 100, 120 110" fill="#fb923c" opacity="0.8">
                     <animate attributeName="d" values="M0 110 C 20 100, 40 120, 60 110 S 100 100, 120 110; M0 110 C 20 120, 40 100, 60 110 S 100 120, 120 110; M0 110 C 20 100, 40 120, 60 110 S 100 100, 120 110" dur="3s" repeatCount="indefinite" />
                 </path>
            </g>
            <path d="M10 80 C 20 40, 40 50, 50 80 S 80 120, 90 80" fill="#27272a" opacity="0.4" transform="translate(10, -30)">
                 <animateTransform attributeName="transform" type="scale" values="1; 1.1; 1" dur="10s" repeatCount="indefinite"/>
            </path>
            <path d="M10 110 L 20 70 L 30 80 L 35 40 L 45 60 L 50 30 L 55 60 L 65 40 L 70 80 L 80 70 L 90 110 Z" fill="#18181b" transform="translate(10, 0)"/>
            <path d="M40 110 L 45 70 L 55 80 L 60 40 L 70 60 L 75 30 L 80 60 L 85 40 L 90 80 L 100 70 L 110 110 Z" fill="#0c0a09" transform="translate(-15, 0)"/>
            <path d="M50 110 L 55 70 L 60 40 L 65 70 L 70 110" fill="url(#dk-lava-grad)" transform="translate(0 5)">
                 <animate attributeName="d" values="M50 110 L 55 70 L 60 40 L 65 70 L 70 110; M50 110 L 58 75 L 60 45 L 62 75 L 70 110; M50 110 L 55 70 L 60 40 L 65 70 L 70 110" dur="2.5s" repeatCount="indefinite"/>
            </path>
            <g>
                <use href="#dk-ember-particle" x="50" y="100" />
                <use href="#dk-ember-particle" x="70" y="100">
                     <animateTransform attributeName="transform" type="translate" values="0 0; -8 -70; -5 -140" dur="5s" repeatCount="indefinite" begin="1s"/>
                </use>
                <use href="#dk-ember-particle" x="60" y="80">
                    <animateTransform attributeName="transform" type="translate" values="0 0; 2 -50; 0 -100" dur="3s" repeatCount="indefinite" begin="2.5s"/>
                </use>
            </g>
        </g>
    </svg>
);
const SunCastleIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 120 120" className={className} xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="sun-gold-grad" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop offset="0%" stopColor="#fefce8" />
                <stop offset="100%" stopColor="#facc15" />
            </linearGradient>
            <filter id="sun-epic-glow">
                <feDropShadow dx="0" dy="2" stdDeviation="8" floodColor="#fde047" floodOpacity="0.9">
                    <animate attributeName="stdDeviation" values="8;10;8" dur="3s" repeatCount="indefinite" />
                </feDropShadow>
            </filter>
            <symbol id="sun-sparkle">
                 <path d="M-2 -2 L 2 2 M-2 2 L 2 -2" stroke="white" strokeWidth="1"/>
                 <path d="M0 -3 L 0 3 M-3 0 L 3 0" stroke="#fef08a" strokeWidth="0.8"/>
            </symbol>
        </defs>
        <g filter="url(#sun-epic-glow)">
            <path d="M10 110 L 110 110 L 110 90 L 90 90 L 90 70 L 30 70 L 30 90 L 10 90 Z" fill="#fef3c7" />
            <path d="M35 70 L 85 70 L 80 50 L 40 50 Z" fill="url(#sun-gold-grad)"/>
            <path d="M45 50 L 75 50 L 70 20 L 50 20 Z" fill="#fef9c3"/>
            <path d="M60 5 L 65 18 L 55 18 Z" fill="#fde047"/>
            <g>
                <path d="M20 70 L 30 60 L 25 50 Z" fill="url(#sun-gold-grad)">
                    <animateTransform attributeName="transform" type="translate" values="0 0; 0 -3; 0 0" dur="4s" repeatCount="indefinite" />
                </path>
                <path d="M100 70 L 90 60 L 95 50 Z" fill="url(#sun-gold-grad)">
                     <animateTransform attributeName="transform" type="translate" values="0 0; 0 -4; 0 0" dur="5s" repeatCount="indefinite" begin="1s"/>
                </path>
            </g>
            <circle cx="60" cy="30" r="12" fill="#fefce8"/>
            <circle cx="60" cy="30" r="10" fill="white">
                <animate attributeName="r" values="10;11;10" dur="3s" repeatCount="indefinite" />
            </circle>
            <g>
                <use href="#sun-sparkle" x="40" y="40">
                     <animateTransform attributeName="transform" type="scale" values="1;1.5;1" dur="2s" repeatCount="indefinite"/>
                     <animate attributeName="opacity" values="1;0;1" dur="4s" repeatCount="indefinite"/>
                </use>
                <use href="#sun-sparkle" x="80" y="60">
                    <animateTransform attributeName="transform" type="scale" values="1;1.5;1" dur="2s" repeatCount="indefinite" begin="1.5s"/>
                     <animate attributeName="opacity" values="1;0;1" dur="4s" repeatCount="indefinite" begin="1.5s"/>
                </use>
                <use href="#sun-sparkle" x="25" y="80">
                    <animateTransform attributeName="transform" type="scale" values="1;1.5;1" dur="2s" repeatCount="indefinite" begin="0.5s"/>
                     <animate attributeName="opacity" values="1;0;1" dur="4s" repeatCount="indefinite" begin="0.5s"/>
                </use>
                 <use href="#sun-sparkle" x="95" y="85">
                    <animateTransform attributeName="transform" type="scale" values="1;1.5;1" dur="2s" repeatCount="indefinite" begin="2.5s"/>
                     <animate attributeName="opacity" values="1;0;1" dur="4s" repeatCount="indefinite" begin="2.5s"/>
                </use>
            </g>
        </g>
    </svg>
);
const VexCastleIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg viewBox="0 0 120 120" className={className} xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="vex-crystal-grad" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop offset="0%" stopColor="#2e1065" />
                <stop offset="100%" stopColor="#1e1b4b" />
            </linearGradient>
            <linearGradient id="vex-eye-grad" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop offset="0%" stopColor="#f472b6" />
                <stop offset="100%" stopColor="#d946ef" />
            </linearGradient>
            <filter id="vex-fear-glow">
                <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#a21caf" floodOpacity="0.8">
                    <animate attributeName="flood-opacity" values="0.8; 1; 0.8" dur="3s" repeatCount="indefinite" />
                </feDropShadow>
            </filter>
            <symbol id="vex-smoke-wisp">
                <path d="M0 50 C 10 -10, -10 -30, 0 -50" stroke="#c084fc" strokeWidth="2" fill="none" opacity="0.6">
                    <animate attributeName="stroke-width" values="2;3;2" dur="5s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0;0.6;0" dur="5s" repeatCount="indefinite" />
                </path>
            </symbol>
        </defs>
        <g filter="url(#vex-fear-glow)">
            <g>
                <use href="#vex-smoke-wisp" x="40" y="100">
                    <animateTransform attributeName="transform" type="translate" values="0 0; 5 -20; -5 -40; 0 -60" dur="5s" repeatCount="indefinite" begin="0s" />
                    <animateTransform attributeName="transform" type="scale" values="1; 1.2; 1" additive="sum" dur="5s" repeatCount="indefinite" />
                </use>
                <use href="#vex-smoke-wisp" x="80" y="100">
                     <animateTransform attributeName="transform" type="translate" values="0 0; -5 -25; 5 -50; 0 -70" dur="6s" repeatCount="indefinite" begin="1s" />
                </use>
                <use href="#vex-smoke-wisp" x="60" y="110">
                    <animateTransform attributeName="transform" type="translate" values="0 0; 0 -80" dur="4s" repeatCount="indefinite" begin="2s" />
                    <animateTransform attributeName="transform" type="scale" values="1.2; 1.4; 1.2" additive="sum" dur="4s" repeatCount="indefinite" />
                </use>
            </g>
            <g>
                <path d="M60 110 L 10 90 L 25 95 L 20 50 L 45 65 L 60 20 L 75 65 L 100 50 L 95 95 L 110 90 Z" fill="url(#vex-crystal-grad)" stroke="#581c87" strokeWidth="1" />
                <path d="M50 110 L 30 95 L 40 70 L 60 50 L 80 70 L 90 95 Z" fill="#1e1b4b" />
            </g>
            <g>
                <path d="M15 40 L 20 35 L 25 45 Z" fill="#2e1065" stroke="#a855f7" strokeWidth="0.5">
                    <animateTransform attributeName="transform" type="rotate" from="0 20 40" to="360 20 40" dur="15s" repeatCount="indefinite" />
                    <animateTransform attributeName="transform" type="translate" values="0 0; 0 -5; 0 0" additive="sum" dur="7s" repeatCount="indefinite" />
                </path>
                <path d="M95 40 L 100 45 L 105 35 Z" fill="#2e1065" stroke="#a855f7" strokeWidth="0.5">
                    <animateTransform attributeName="transform" type="rotate" from="360 100 40" to="0 100 40" dur="18s" repeatCount="indefinite" />
                    <animateTransform attributeName="transform" type="translate" values="0 0; 0 -4; 0 0" additive="sum" dur="6s" repeatCount="indefinite" begin="1s"/>
                </path>
            </g>
            <g transform="translate(60, 75) scale(1.2)">
                <path d="M-15 0 C -10 -10, 10 -10, 15 0 C 10 10, -10 10, -15 0" fill="#1e1b4b" stroke="#f472b6" strokeWidth="1"/>
                <circle cx="0" cy="0" r="5" fill="url(#vex-eye-grad)"/>
                <path d="M-15 0 C -10 -10, 10 -10, 15 0" fill="#1e1b4b" >
                    <animate attributeName="d" values="M-15 0 C -10 -10, 10 -10, 15 0; M-15 0 C -10 2, 10 2, 15 0; M-15 0 C -10 -10, 10 -10, 15 0" dur="4s" repeatCount="indefinite" begin="2s" />
                </path>
            </g>
            <g stroke="#f0abfc" strokeWidth="1" fill="none">
                <path d="M60,20 L75,65 L95,95" strokeDasharray="100" strokeDashoffset="100">
                     <animate attributeName="stroke-dashoffset" values="100; 0; 100" dur="6s" repeatCount="indefinite" />
                </path>
                <path d="M60,20 L45,65 L25,95" strokeDasharray="100" strokeDashoffset="100">
                     <animate attributeName="stroke-dashoffset" values="100; 0; 100" dur="5s" repeatCount="indefinite" begin="1s" />
                </path>
            </g>
        </g>
    </svg>
);
const AllianceCastleIcon: React.FC<{ alliance: Alliance, className?: string }> = ({ alliance, className }) => {
    switch (alliance) {
        case Alliance.FFS: return <FfsCastleIcon className={className} />;
        case Alliance.DK: return <DkCastleIcon className={className} />;
        case Alliance.SUN: return <SunCastleIcon className={className} />;
        case Alliance.VEX: return <VexCastleIcon className={className} />;
        default: return null;
    }
};

// --- EPIC LEADER CASTLES ---
const FfsLeaderCastleIcon: React.FC<{className?: string}> = ({className}) => (
    <svg viewBox="0 0 120 120" className={className} xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="ffs-leader-shell-grad" x1="0.5" y1="0" x2="0.5" y2="1"><stop offset="0%" stopColor="#e0f2fe"/><stop offset="100%" stopColor="#7dd3fc"/></linearGradient>
            <radialGradient id="ffs-leader-orb-grad" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="white"/><stop offset="70%" stopColor="#38bdf8"/><stop offset="100%" stopColor="#0369a1"/></radialGradient>
            <filter id="ffs-leader-glow"><feDropShadow dx="0" dy="4" stdDeviation="8" floodColor="#0ea5e9" floodOpacity="1"><animate attributeName="stdDeviation" values="8;10;8" dur="4s" repeatCount="indefinite"/></feDropShadow></filter>
            <path id="ffs-leader-cascade" d="M0 0 C 10 20, -10 40, 0 60" fill="none" stroke="url(#ffs-leader-orb-grad)" strokeWidth="3" opacity="0.9"/>
        </defs>
        <g filter="url(#ffs-leader-glow)">
            <ellipse cx="60" cy="110" rx="60" ry="20" fill="#0ea5e9" opacity="0.6"><animate attributeName="rx" values="60;62;60" dur="4s" repeatCount="indefinite"/></ellipse>
            <path d="M60 115 C 0 115, 5 50, 30 30 C 40 50, 50 80, 60 90 C 70 80, 80 50, 90 30 C 115 50, 120 115, 60 115 Z" fill="url(#ffs-leader-shell-grad)"/>
            <path d="M60 110 C 20 110, 30 60, 45 40 C 50 60, 55 85, 60 95 C 65 85, 70 60, 75 40 C 90 60, 100 110, 60 110 Z" fill="#f0f9ff"/>
            <g transform="translate(60 50)">
                <circle cx="0" cy="0" r="22" fill="url(#ffs-leader-orb-grad)"><animate attributeName="r" values="22;24;22" dur="4s" repeatCount="indefinite"/></circle>
                <circle cx="0" cy="0" r="20" fill="none" stroke="white" strokeWidth="1.5" strokeOpacity="0.9" strokeDasharray="6 12"><animate attributeName="stroke-dashoffset" from="0" to="18" dur="3s" repeatCount="indefinite"/></circle>
            </g>
            <g>
                <use href="#ffs-leader-cascade" x="45" y="55"><animateMotion path="M0 0 L -10 50" dur="2.5s" repeatCount="indefinite" begin="0s"/><animate attributeName="opacity" values="1;0" dur="2.5s" repeatCount="indefinite"/></use>
                <use href="#ffs-leader-cascade" x="75" y="55"><animateMotion path="M0 0 L 10 50" dur="2.8s" repeatCount="indefinite" begin="0.8s"/><animate attributeName="opacity" values="1;0" dur="2.8s" repeatCount="indefinite"/></use>
                <use href="#ffs-leader-cascade" x="60" y="55" transform="scale(1.2)"><animateMotion path="M0 0 L 0 52" dur="2.2s" repeatCount="indefinite" begin="1.2s"/><animate attributeName="opacity" values="1;0" dur="2.2s" repeatCount="indefinite"/></use>
            </g>
        </g>
    </svg>
);
const DkLeaderCastleIcon: React.FC<{className?: string}> = ({className}) => (
    <svg viewBox="0 0 120 120" className={className} xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="dk-leader-lava-grad" x1="0.5" y1="0" x2="0.5" y2="1"><stop offset="0%" stopColor="#fef08a"/><stop offset="50%" stopColor="#f59e0b"/><stop offset="100%" stopColor="#dc2626"/></linearGradient>
            <filter id="dk-leader-glow"><feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#f97316" floodOpacity="1"><animate attributeName="flood-opacity" values="1;0.8;1" dur="2s" repeatCount="indefinite"/></feDropShadow></filter>
            <filter id="dk-leader-haze"><feTurbulence type="fractalNoise" baseFrequency="0.08 0.4" numOctaves="2" result="turbulence"><animate attributeName="baseFrequency" values="0.08 0.4; 0.08 0.45; 0.08 0.4" dur="1.5s" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" in2="turbulence" scale="3"/></filter>
        </defs>
        <g filter="url(#dk-leader-glow)">
            <g filter="url(#dk-leader-haze)">
                <ellipse cx="60" cy="115" rx="60" ry="25" fill="url(#dk-leader-lava-grad)"/>
            </g>
            <path d="M5 115 L 20 60 l 10 10 L 35 30 l 10 20 L 50 15 l 5 35 L 65 30 l 5 10 L 80 60 l 15 -15 L 115 115 Z" fill="#18181b"/>
            <path d="M25 115 L 35 70 l 5 10 L 45 40 L 55 25 L 65 40 L 75 80 L 95 115 Z" fill="#0c0a09"/>
            <path d="M50 115 L 55 70 L 60 35 L 65 70 L 70 115" fill="url(#dk-leader-lava-grad)" transform="translate(0 5)"><animate attributeName="d" values="M50 115 L 55 70 L 60 35 L 65 70 L 70 115; M50 115 L 58 75 L 60 40 L 62 75 L 70 115; M50 115 L 55 70 L 60 35 L 65 70 L 70 115" dur="2s" repeatCount="indefinite"/></path>
            <circle cx="60" cy="38" r="8" fill="#fef08a" opacity="0.8"><animate attributeName="r" values="8;10;8" dur="2s" repeatCount="indefinite"/></circle>
        </g>
    </svg>
);
const SunLeaderCastleIcon: React.FC<{className?: string}> = ({className}) => (
    <svg viewBox="0 0 120 120" className={className} xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="sun-leader-gold-grad" x1="0.5" y1="0" x2="0.5" y2="1"><stop offset="0%" stopColor="white"/><stop offset="100%" stopColor="#fcd34d"/></linearGradient>
            <radialGradient id="sun-leader-core-grad"><stop offset="0%" stopColor="white"/><stop offset="100%" stopColor="#fde047"/></radialGradient>
            <filter id="sun-leader-glow"><feDropShadow dx="0" dy="0" stdDeviation="12" floodColor="#facc15" floodOpacity="1"><animate attributeName="stdDeviation" values="12;14;12" dur="3s" repeatCount="indefinite"/></feDropShadow></filter>
        </defs>
        <g filter="url(#sun-leader-glow)">
            <path d="M30 110 L 90 110 L 90 100 A 30 30 0 0 0 30 100 Z" fill="#fef3c7"><animateTransform attributeName="transform" type="translate" values="0 0; 0 -5; 0 0" dur="5s" repeatCount="indefinite"/></path>
            <path d="M20 100 L 100 100 L 100 80 L 80 80 L 80 60 L 40 60 L 40 80 L 20 80 Z" fill="url(#sun-leader-gold-grad)"/>
            <path d="M45 60 L 75 60 L 70 30 L 50 30 Z" fill="#fef9c3"/>
            <g>
                <path d="M30 50 L 40 40 L 35 30 Z" fill="#fef9c3"><animateTransform attributeName="transform" type="rotate" from="0 35 40" to="360 35 40" dur="20s" repeatCount="indefinite"/></path>
                <path d="M90 50 L 80 40 L 85 30 Z" fill="#fef9c3"><animateTransform attributeName="transform" type="rotate" from="360 85 40" to="0 85 40" dur="20s" repeatCount="indefinite"/></path>
            </g>
            <circle cx="60" cy="45" r="18" fill="url(#sun-leader-core-grad)"><animate attributeName="r" values="18;20;18" dur="3s" repeatCount="indefinite"/></circle>
        </g>
    </svg>
);
const VexLeaderCastleIcon: React.FC<{className?: string}> = ({className}) => (
    <svg viewBox="0 0 120 120" className={className} xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="vex-leader-crystal-grad" x1="0.5" y1="0" x2="0.5" y2="1"><stop offset="0%" stopColor="#3b0764"/><stop offset="100%" stopColor="#1e1b4b"/></linearGradient>
            <radialGradient id="vex-leader-vortex-grad" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#f472b6"/><stop offset="70%" stopColor="#a21caf"/><stop offset="100%" stopColor="#581c87" stopOpacity="0.5"/></radialGradient>
            <filter id="vex-leader-glow"><feDropShadow dx="0" dy="2" stdDeviation="8" floodColor="#d946ef" floodOpacity="1"><animate attributeName="flood-opacity" values="1;0.7;1" dur="2.5s" repeatCount="indefinite"/></feDropShadow></filter>
        </defs>
        <g filter="url(#vex-leader-glow)">
            <ellipse cx="60" cy="110" rx="55" ry="15" fill="url(#vex-leader-vortex-grad)" opacity="0.5"><animateTransform attributeName="transform" type="rotate" from="0 60 110" to="360 60 110" dur="10s" repeatCount="indefinite"/></ellipse>
            <path d="M60 110 L 5 80 L 30 85 L 15 40 L 40 60 L 60 10 L 80 60 L 105 40 L 90 85 L 115 80 Z" fill="url(#vex-leader-crystal-grad)" stroke="#a855f7" strokeWidth="1"/>
            <g transform="translate(60, 65)">
                <circle cx="0" cy="0" r="20" fill="url(#vex-leader-vortex-grad)"><animateTransform attributeName="transform" type="rotate" from="360" to="0" dur="5s" repeatCount="indefinite"/></circle>
                <path d="M-18 0 a 18 18 0 0 1 36 0" stroke="white" strokeWidth="1.5" fill="none"><animate attributeName="d" values="M-18 0 a 18 18 0 0 1 36 0; M-18 0 a 10 10 0 0 1 36 0; M-18 0 a 18 18 0 0 1 36 0" dur="2s" repeatCount="indefinite"/></path>
            </g>
            <g stroke="#f472b6" strokeWidth="1.5" fill="none">
                <path d="M60,10 L 15,40"><animate attributeName="opacity" values="0;1;0" dur="3s" repeatCount="indefinite" begin="0s"/></path>
                <path d="M60,10 L 105,40"><animate attributeName="opacity" values="0;1;0" dur="3s" repeatCount="indefinite" begin="0.5s"/></path>
                <path d="M30,85 L 60,65 L 90,85"><animate attributeName="opacity" values="0;1;0" dur="3s" repeatCount="indefinite" begin="1s"/></path>
            </g>
        </g>
    </svg>
);

const AllianceLeaderCastleIcon: React.FC<{ alliance: Alliance, className?: string }> = ({ alliance, className }) => {
    switch (alliance) {
        case Alliance.FFS: return <FfsLeaderCastleIcon className={className} />;
        case Alliance.DK: return <DkLeaderCastleIcon className={className} />;
        case Alliance.SUN: return <SunLeaderCastleIcon className={className} />;
        case Alliance.VEX: return <VexLeaderCastleIcon className={className} />;
        default: return null;
    }
};

const CentralCrystalCastleIcon: React.FC<{ className?: string, isSelected: boolean, onSelect: () => void }> = ({ className, isSelected, onSelect }) => (
  <div className={`w-full h-full flex items-center justify-center relative cursor-pointer ${className}`} onClick={onSelect}>
    <svg viewBox="0 0 200 200" className="w-full h-full overflow-visible">
      <defs>
        <linearGradient id="central-stone-grad" x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="#4b5563" />
          <stop offset="100%" stopColor="#1f2937" />
        </linearGradient>
        <radialGradient id="central-crystal-grad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="white" />
          <stop offset="60%" stopColor="#fca5a5" />
          <stop offset="100%" stopColor="#b91c1c" />
        </radialGradient>
        <filter id="central-crystal-glow">
          <feDropShadow dx="0" dy="0" stdDeviation="15" floodColor="#ef4444" floodOpacity="1">
            <animate attributeName="stdDeviation" values="15;20;15" dur="3s" repeatCount="indefinite" />
          </feDropShadow>
        </filter>
        <symbol id="central-rock-shard" >
          <path d="M-10 -5 L 10 -8 L 5 10 Z" fill="#2d3748" />
        </symbol>
      </defs>

      <g opacity="0.7">
        <g>
          <animateTransform attributeName="transform" type="rotate" from="0 100 100" to="360 100 100" dur="25s" repeatCount="indefinite"/>
          <use href="#central-rock-shard" x="100" y="30" transform="scale(2)" />
        </g>
        <g>
          <animateTransform attributeName="transform" type="rotate" from="360 100 100" to="0 100 100" dur="35s" repeatCount="indefinite"/>
          <use href="#central-rock-shard" x="30" y="150" transform="scale(2.5) rotate(180)" />
        </g>
         <g>
          <animateTransform attributeName="transform" type="rotate" from="0 100 100" to="-360 100 100" dur="30s" repeatCount="indefinite"/>
          <use href="#central-rock-shard" x="170" y="140" transform="scale(2.2) rotate(90)" />
        </g>
      </g>

      <g>
        <path d="M40 180 C 40 140, 160 140, 160 180 L 160 190 L 40 190 Z" fill="url(#central-stone-grad)" stroke="#111827" strokeWidth="2" />
        <path d="M50 120 C 50 90, 150 90, 150 120 L 150 180 L 50 180 Z" fill="url(#central-stone-grad)" />
        <path d="M50 120 L 150 120 L 150 110 L 140 110 L 140 105 L 130 105 L 130 110 L 120 110 L 120 105 L 110 105 L 110 110 L 100 110 L 100 105 L 90 105 L 90 110 L 80 110 L 80 105 L 70 105 L 70 110 L 60 110 L 60 105 L 50 105 Z" fill="#1f2937" />
      </g>
      
      <g filter="url(#central-crystal-glow)" transform="translate(0, -20)">
         <animateTransform attributeName="transform" type="translate" values="0 -20; 0 -30; 0 -20" dur="4s" repeatCount="indefinite" />
         <path d="M100 40 L 60 100 L 140 100 Z" fill="#dc2626" />
         <path d="M100 160 L 60 100 L 140 100 Z" fill="#b91c1c" />
         <path d="M50 70 L 100 100 L 50 130 Z" fill="#ef4444" />
         <path d="M150 70 L 100 100 L 150 130 Z" fill="#ef4444" />
         
         <circle cx="100" cy="100" r="30" fill="url(#central-crystal-grad)">
           <animate attributeName="r" values="30;33;30" dur="3s" repeatCount="indefinite" />
         </circle>
      </g>

      {isSelected && (
        <circle cx="100" cy="100" r="110" fill="none" stroke="white" strokeWidth="2" strokeDasharray="10 5" opacity="0.8">
             <animate attributeName="r" values="105;120;105" dur="2s" repeatCount="indefinite"/>
             <animate attributeName="opacity" values="0.8;0.3;0.8" dur="2s" repeatCount="indefinite"/>
        </circle>
      )}

    </svg>
  </div>
);

const CastleComponent: React.FC<{ castle: Castle; isSelected: boolean; onSelect: (id: string) => void; }> = ({ castle, isSelected, onSelect }) => {
  const { position, alliance, id, isLeader, isAlive, health, maxHealth, action } = castle;
  
  if (!isAlive) {
      return null;
  }

  const style: React.CSSProperties = {
    position: 'absolute',
    left: `${position.x * TILE_SIZE_PX}px`,
    top: `${position.y * TILE_SIZE_PX}px`,
    width: `${CASTLE_SIZE.width * TILE_SIZE_PX}px`,
    height: `${CASTLE_SIZE.height * TILE_SIZE_PX}px`,
    transformOrigin: 'center center',
  };
  const allianceInfo = ALLIANCE_DATA[alliance];
  
  const transformClass = isLeader 
    ? "transition-transform duration-300 ease-in-out hover:scale-125 scale-110 z-10"
    : "transition-transform duration-300 ease-in-out hover:scale-110";

  const isAttacking = action === GameAction.ATTACKING_CASTLE || action === GameAction.ATTACKING_CENTER;

  return (
    <div className={`absolute cursor-pointer ${transformClass}`} style={style} onClick={() => onSelect(id)}>
       {isAttacking && (
        <div className="absolute inset-[-15%] border-2 border-red-500 rounded-full animate-ping opacity-80"></div>
       )}
       {isLeader ? (
         <AllianceLeaderCastleIcon alliance={alliance} className="w-full h-full" />
       ) : (
         <AllianceCastleIcon alliance={alliance} className="w-full h-full" />
       )}
       {isSelected && (
         <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <svg viewBox="0 0 100 100" className="w-[150%] h-[150%] overflow-visible">
                <circle cx="50" cy="50" r="45" fill="none" stroke="white" strokeWidth="1.5" opacity="0.8">
                    <animate attributeName="r" values="42;48;42" dur="1.5s" repeatCount="indefinite"/>
                    <animate attributeName="opacity" values="0.8;0.4;0.8" dur="1.5s" repeatCount="indefinite"/>
                </circle>
            </svg>
         </div>
       )}
       {/* UI for Health and Name */}
       <div className="absolute -bottom-7 left-1/2 -translate-x-1/2 w-max flex flex-col items-center space-y-1">
          <div className="w-[60px]">
             <HealthBar health={health} maxHealth={maxHealth} />
          </div>
          <div className="flex items-center space-x-1 bg-black/60 px-2 py-0.5 rounded-full border border-gray-600">
           <span className={`font-bold text-xs ${allianceInfo.iconColor}`}>
             {health}/{maxHealth}
           </span>
           <span className="text-xs font-semibold text-gray-200 whitespace-nowrap">
             {isLeader ? `[${allianceInfo.name}] Leader` : `[${allianceInfo.name}] ${id.split('-')[1]}`}
           </span>
         </div>
       </div>
    </div>
  );
};

const Background: React.FC = () => (
    <div className="absolute inset-0 bg-black overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(29,78,216,0.15)_0%,_rgba(0,0,0,0)_60%)] opacity-50"></div>
        <div 
            className="absolute inset-0" 
            style={{
                backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 800 800\'%3E%3Cg fill=\'none\' stroke=\'%234f46e5\' stroke-width=\'1\'%3E%3Cpath d=\'M799 400C799 179.78 620.22 1 400 1S1 179.78 1 400s178.78 399 399 399 399-178.78 399-399z\'/%3E%3Cpath d=\'M750 400C750 207.25 592.75 50 400 50S50 207.25 50 400s142.75 350 350 350 350-142.75 350-350z\'/%3E%3Cpath d=\'M700 400C700 235.32 564.68 100 400 100S100 235.32 100 400s135.32 300 300 300 300-135.32 300-300z\'/%3E%3Cpath d=\'M650 400C650 263.39 536.61 150 400 150S150 263.39 150 400s113.39 250 250 250 250-113.39 250-250z\'/%3E%3Cpath d=\'M600 400C600 291.46 508.54 200 400 200S200 291.46 200 400s91.46 200 200 200 200-91.46 200-200z\'/%3E%3Cpath d=\'M550 400C550 319.53 480.47 250 400 250S250 319.53 250 400s69.53 150 150 150 150-69.53 150-150z\'/%3E%3Cpath d=\'M500 400C500 347.6 452.4 300 400 300S300 347.6 300 400s47.6 100 100 100 100-47.6 100-100z\'/%3E%3Cpath d=\'M450 400C450 375.67 424.33 350 400 350S350 375.67 350 400s25.67 50 50 50 50-25.67 50-50z\'/%3E%3C/g%3E%3C/svg%3E")',
                backgroundSize: 'cover',
                opacity: 0.1,
                animation: 'spin 150s linear infinite',
            }}
        />
        <div 
            className="absolute inset-0 bg-repeat"
            style={{
                backgroundImage: 'url("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAABGdBTUEAALGPC/xhBQAAACBjSFJNAAB6JgAAgIQAAPoAAACA6AAAdTAAAOpgAAA6mAAAF3CculE8AAAABmJLR0QAAAAAAAD5Q7t/AAAACXBIWXMAAAsTAAALEwEAmpwYAAAAB3RJTUUH5wsIEyoZjJackAAAAoVJREFUWMPt11tPE0EUBOBz/vA2YBNSSnsb25ZtC8GItgYJI0QRoyKIGhUjAhElxhAxGokT4g/wJ0Ai3oA0YjwQjUaMMYa4/wM1EGN3Z/e2N+3M7N68efP+7MzsLga4zWbzPqNRtA9NfR/5/H7t14/p+b5v6p732i/ZfCgP6qG3pB6dYf++5i48vXkT4+l+023p1YqwA0eA1u2w9G+L/k+gBvAc2d0PAy23gG0F7CgwfS9UAYu/0EsgE1gK1gA5gK9hM4EmsAs8d2ZlAEHsJNHoAHeD+chNQNnATOFcMQUgExgExgCPAecAxYBC4CJwDbgVrAJrDXsB/YBNYDN4AtwI/EdoHtgK3AZuBWsBGqBG+BGYDdwGvgWvAR+AfcBj4BvwHvgC/Af+A38B/4CfxH4A/wT+B/4L/gD/C/4H/gH/A/+C/4A/wv+B/4B/wP/gf+A/8H/4H/wP/Af+B/wD/gf+A/8D/wP/Af+B/wH/gf+B/8D/wL/gX/Bf+C/4F/wX/Av+Bf8D/4L/gX/Bf+B/wH/g//gf0B/wT/A/8F/4D/wH/gf+A/8D/wP/gf+A/8D/wP/gf+A/8D/wP/gf+A/8D/wP/gf+B/8D/wP/gf+A/8D/wP/gf+A/8D/wP/gf+B/8H/wP/Af+B/8D/wH/gf+B/8L/gX/Bf+C/4F/wX/Av+Bf8F/wL/gv+Bf8B/4H/wP/gf+A/8D/wP/gf+A/8D/wH/gf+A/8D/wP/gf+A/8D/wP/gf+A/8D/wH/gf+A/8D/wH/g/8D/wL/gP/Bf+C/4D/wH/gX/Bf8F/4L/gX/Bf+C/8B/4H/wH/gP/A/8D/wH/gf+A/8D/wH/gf+A/8D/wP/gf+A/8D/wP/gf+A/8D/wP/gf+A/8D/wH/gf+A/8D/wP/gf+A/8D/wH/gf8B/4H/gf/A/+B/wP/gf+B/wP/gf+B/8H/wH/gf+B/8D/wH/gf+A/8D/wH/gf+A/8D/wH/gf+A/8D/wH/gf+A/8L/gP/Bf+B/wH/gP/Bf+B/wH/gv+A/8D/wH/gv+B/4D/wH/gf+B/4D/wH/gH/A/+B/4D/wH/gH/A/+A/4D/wP/gf8B/4H/wH/gP/A/8D/wH/gf+A/8D/wH/gf+A/8D/wH/gf+B/4D/wH/gf+A/8D/wP/A/+B/8D/wH/gf+A/8B/wL/gP/Af+B8FfAGPAG+BM8D36e3b2e3b2/8D9g9120AAAAASUVORK5CYII=")',
                opacity: 0.5,
                animation: 'slide 60s linear infinite',
            }}
        />
        <div 
            className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(168,85,247,0.2)_0,_rgba(0,0,0,0)_50%)]" 
            style={{ animation: 'pulse 10s cubic-bezier(0.4, 0, 0.6, 1) infinite' }}
        />
        <style>{`
            @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            @keyframes slide { from { background-position: 0 0; } to { background-position: -512px 0; } }
            @keyframes pulse { 0%, 100% { opacity: 0.5; } 50% { opacity: 0.8; } }
        `}</style>
    </div>
);

const AttackAnimation: React.FC<{
  startPos: { x: number; y: number };
  endPos: { x: number; y: number };
  color: string;
}> = ({ startPos, endPos, color }) => {
  const dx = endPos.x - startPos.x;
  const dy = endPos.y - startPos.y;
  const distance = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);
  const animationDuration = '4s';

  // useId is a hook, so it must be called at the top level.
  const uniqueId = React.useId().replace(/:/g, '');

  const keyframes = `
    @keyframes move-${uniqueId} {
      from { transform: translateX(0); }
      to { transform: translateX(${distance}px); }
    }
    @keyframes fade-${uniqueId} {
      0%, 80% { opacity: 1; }
      100% { opacity: 0; }
    }
    @keyframes pulse-glow {
      from { filter: brightness(1) drop-shadow(0 0 4px ${color}); }
      to { filter: brightness(1.75) drop-shadow(0 0 8px ${color}); }
    }
  `;

  const containerStyle: React.CSSProperties = {
    position: 'absolute',
    left: startPos.x,
    top: startPos.y,
    height: '1px',
    width: '1px',
    transform: `rotate(${angle}deg)`,
    transformOrigin: '0 0',
    willChange: 'transform',
    animation: `fade-${uniqueId} ${animationDuration} linear forwards`,
  };

  const movingPartStyle: React.CSSProperties = {
    width: '30px',
    height: '30px',
    position: 'absolute',
    top: '-15px', /* Center the V-formation on the rotation axis */
    left: 0,
    animation: `move-${uniqueId} ${animationDuration} linear forwards`,
    willChange: 'transform',
  };

  const orbStyle: React.CSSProperties = {
    position: 'absolute',
    borderRadius: '50%',
    backgroundColor: color,
    animation: `pulse-glow 0.8s infinite alternate ease-in-out`,
  };

  return (
    <>
      <style>{keyframes}</style>
      <div style={containerStyle}>
        <div style={movingPartStyle}>
          {/* V-Formation of Orbs */}
          <div style={{ ...orbStyle, width: '12px', height: '12px', top: '9px', left: '15px' }} />
          <div style={{ ...orbStyle, width: '8px', height: '8px', top: '2px', left: '0px' }} />
          <div style={{ ...orbStyle, width: '8px', height: '8px', top: '20px', left: '0px' }} />
        </div>
      </div>
    </>
  );
};

const TileMap: React.FC<{ castles: Castle[], selectedId: string | null, onSelect: (id: string | null) => void, gameTime: number }> = ({ castles, selectedId, onSelect, gameTime }) => {
    const [view, setView] = useState({ x: - (MAP_WIDTH * TILE_SIZE_PX / 4), y: - (MAP_HEIGHT * TILE_SIZE_PX / 4), zoom: 0.5 });
    const isPanning = useRef(false);
    const lastMousePos = useRef({ x: 0, y: 0 });
    const mapContainerRef = useRef<HTMLDivElement>(null);

    const handleWheel = (e: React.WheelEvent) => {
        e.preventDefault();
        const zoomFactor = 1.1;
        const newZoom = e.deltaY < 0 ? view.zoom * zoomFactor : view.zoom / zoomFactor;
        const boundedZoom = Math.max(0.2, Math.min(2, newZoom));
        
        const rect = mapContainerRef.current!.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        const mousePointTo = {
            x: (mouseX - view.x) / view.zoom,
            y: (mouseY - view.y) / view.zoom,
        };

        setView({
            zoom: boundedZoom,
            x: mouseX - mousePointTo.x * boundedZoom,
            y: mouseY - mousePointTo.y * boundedZoom,
        });
    };
    const handleMouseDown = (e: React.MouseEvent) => {
        const target = e.target as HTMLElement;
        if (target.closest('.castle-or-tower')) {
             return;
        }
        isPanning.current = true;
        lastMousePos.current = { x: e.clientX, y: e.clientY };
        mapContainerRef.current!.style.cursor = 'grabbing';
    };
    const handleMouseUp = () => {
        isPanning.current = false;
        mapContainerRef.current!.style.cursor = 'grab';
    };
    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isPanning.current) return;
        const dx = e.clientX - lastMousePos.current.x;
        const dy = e.clientY - lastMousePos.current.y;
        lastMousePos.current = { x: e.clientX, y: e.clientY };
        setView(v => ({ ...v, x: v.x + dx, y: v.y + dy }));
    };
    const handleMouseLeave = () => {
        isPanning.current = false;
        mapContainerRef.current!.style.cursor = 'grab';
    };

    const mapInnerStyle: React.CSSProperties = {
        width: `${MAP_WIDTH * TILE_SIZE_PX}px`,
        height: `${MAP_HEIGHT * TILE_SIZE_PX}px`,
        transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})`,
        transformOrigin: '0 0',
    };
   
    const towerStyle: React.CSSProperties = {
        position: 'absolute',
        left: `${CENTRAL_TOWER_POS.x * TILE_SIZE_PX}px`,
        top: `${CENTRAL_TOWER_POS.y * TILE_SIZE_PX}px`,
        width: `${CENTRAL_TOWER_SIZE.width * TILE_SIZE_PX}px`,
        height: `${CENTRAL_TOWER_SIZE.height * TILE_SIZE_PX}px`,
    };

  return (
    <div
      ref={mapContainerRef}
      className="w-full h-full bg-black overflow-hidden border-4 border-gray-700 rounded-xl shadow-2xl cursor-grab relative"
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <Background />
      <div className="relative w-full h-full pointer-events-none" style={mapInnerStyle}>
        <div style={towerStyle} className="pointer-events-auto castle-or-tower">
          <CentralCrystalCastleIcon isSelected={selectedId === CENTRAL_TOWER_ID} onSelect={() => onSelect(CENTRAL_TOWER_ID)} />
        </div>
        {castles.map(castle => (
          <div key={castle.id} className="pointer-events-auto castle-or-tower">
             <CastleComponent castle={castle} isSelected={selectedId === castle.id} onSelect={onSelect} />
          </div>
        ))}

        {/* Attack Animations Overlay */}
        <div className="absolute top-0 left-0 w-full h-full overflow-visible pointer-events-none">
            {castles.map(attacker => {
                if (!attacker.isAlive) return null;

                let targetPos: { x: number; y: number } | null = null;
                let actionType = '';

                if (attacker.action === GameAction.ATTACKING_CASTLE && attacker.targetId) {
                    const targetCastle = castles.find(c => c.id === attacker.targetId);
                    if (targetCastle && targetCastle.isAlive) {
                        targetPos = {
                            x: (targetCastle.position.x + CASTLE_SIZE.width / 2) * TILE_SIZE_PX,
                            y: (targetCastle.position.y + CASTLE_SIZE.height / 2) * TILE_SIZE_PX,
                        };
                        actionType = 'castle';
                    }
                } else if (attacker.action === GameAction.ATTACKING_CENTER) {
                    targetPos = {
                        x: (CENTRAL_TOWER_POS.x + CENTRAL_TOWER_SIZE.width / 2) * TILE_SIZE_PX,
                        y: (CENTRAL_TOWER_POS.y + CENTRAL_TOWER_SIZE.height / 2) * TILE_SIZE_PX,
                    };
                    actionType = 'center';
                }

                if (targetPos) {
                    const startPos = {
                        x: (attacker.position.x + CASTLE_SIZE.width / 2) * TILE_SIZE_PX,
                        y: (attacker.position.y + CASTLE_SIZE.height / 2) * TILE_SIZE_PX,
                    };
                    
                    return (
                        <AttackAnimation
                            key={`${attacker.id}-${actionType}-${attacker.lastActionTime}`}
                            startPos={startPos}
                            endPos={targetPos}
                            color={ALLIANCE_DATA[attacker.alliance].hexColor}
                        />
                    );
                }
                
                return null;
            })}
        </div>
      </div>
    </div>
  );
};

export default TileMap;