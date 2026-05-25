import React, { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, Zap, CircleDashed, Wind, Bomb, Target, 
  Settings, Layers, Play, Pause, RefreshCcw, 
  Sparkles, Atom, Database, Activity, Globe,
  Flame, Waves, Sun, Magnet, Cpu
} from 'lucide-react';
import { Particle, Player, Force, ForceType, SimulationMode, ParticleType, Star, CollisionEffect, CollisionEffectType, CollisionResult } from './types';

const MODES: { id: SimulationMode; label: string; icon: any; desc: string }[] = [
  { id: 'static', label: 'พลังงานคงที่', icon: <Zap size={18} />, desc: 'สนามพลังงานที่เสถียรและสงบ' },
  { id: 'chaos', label: 'โกลาหล', icon: <Activity size={18} />, desc: 'การเคลื่อนที่แบบสุ่มพลังงานสูง' },
  { id: 'aggregation', label: 'การรวมตัว', icon: <Target size={18} />, desc: 'อนุภาคดึงดูดเข้าหากันเพื่อสร้างมวล' },
  { id: 'vortex', label: 'พายุน้ำวน', icon: <RefreshCcw size={18} />, desc: 'กระแสพลังงานหมุนวนรุนแรง' },
  { id: 'explosion', label: 'การระเบิด', icon: <Bomb size={18} />, desc: 'อนุภาคผลักออกจากกันอย่างรุนแรง' },
  { id: 'transformation', label: 'การแปรสภาพ', icon: <Sparkles size={18} />, desc: 'อนุภาคเปลี่ยนสถานะตลอดเวลา' },
];

const ENERGY_TYPES: { id: ForceType; label: string; icon: any; color: string; desc: string }[] = [
  { id: 'electric', label: 'ไฟฟ้า', icon: <Zap size={16} />, color: '#00ffff', desc: 'พลังงานประจุไฟฟ้าแรงสูง' },
  { id: 'nuclear', label: 'นิวเคลียร์', icon: <Flame size={16} />, color: '#ff3300', desc: 'พลังงานความร้อนจากการแตกตัว' },
  { id: 'magnetic', label: 'แม่เหล็ก', icon: <Magnet size={16} />, color: '#ff00ff', desc: 'สนามแม่เหล็กที่ดึงดูดและผลักดัน' },
  { id: 'gravity', label: 'แรงโน้มถ่วง', icon: <CircleDashed size={16} />, color: '#6600ff', desc: 'แรงดึงดูดระหว่างมวลสาร' },
  { id: 'shockwave', label: 'คลื่นกระแทก', icon: <Bomb size={16} />, color: '#ff6600', desc: 'แรงอัดอากาศที่รุนแรง' },
  { id: 'atomic', label: 'อะตอม', icon: <Atom size={16} />, color: '#00ffcc', desc: 'แรงยึดเหนี่ยวระดับอนุภาค' },
  { id: 'quark', label: 'ควาร์ก', icon: <Sparkles size={16} />, color: '#ff0066', desc: 'อนุภาคพื้นฐานที่มีพลังงานสูง' },
  { id: 'dark-matter', label: 'สสารมืด', icon: <CircleDashed size={16} />, color: '#1a1a1a', desc: 'สสารลึกลับที่มองไม่เห็น' },
];

const PRESETS = [
  { name: 'พายุไฟฟ้า', energies: ['electric'], mode: 'vortex' as SimulationMode },
  { name: 'การก่อกำเนิด', energies: ['atomic'], mode: 'aggregation' as SimulationMode },
  { name: 'ซูเปอร์โนวา', energies: ['nuclear'], mode: 'explosion' as SimulationMode },
  { name: 'โครงข่ายสมอง', energies: ['electric'], mode: 'chaos' as SimulationMode },
];

const BEHAVIORS: { id: 'static' | 'pulsate' | 'wander' | 'orbit'; label: string; icon: any }[] = [
  { id: 'static', label: 'คงที่', icon: <Target size={14} /> },
  { id: 'pulsate', label: 'สั่นสะเทือน', icon: <Activity size={14} /> },
  { id: 'wander', label: 'พเนจร', icon: <Wind size={14} /> },
  { id: 'orbit', label: 'โคจร', icon: <RefreshCcw size={14} /> },
];

const isMobile = typeof window !== 'undefined' && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const socketRef = useRef<Socket | null>(null);
  const [playerId, setPlayerId] = useState<string>('');
  const [players, setPlayers] = useState<Record<string, Player>>({});
  const [forces, setForces] = useState<Force[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [modes, setModes] = useState<SimulationMode[]>(['chaos']);
  const [activeEnergies, setActiveEnergies] = useState<ForceType[]>(['electric']);
  const [selectedBehavior, setSelectedBehavior] = useState<'static' | 'pulsate' | 'wander' | 'orbit'>('static');
  const [hoveredEnergy, setHoveredEnergy] = useState<ForceType | null>(null);
  const [hoveredMode, setHoveredMode] = useState<SimulationMode | null>(null);
  const [isBottomMenuOpen, setIsBottomMenuOpen] = useState(true);
  const [isTopMenuOpen, setIsTopMenuOpen] = useState(true);
  
  const [fps, setFps] = useState(60);
  const lastTimeRef = useRef<number>(performance.now());
  const frameCountRef = useRef<number>(0);

  // Simulation Config
  const [config, setConfig] = useState({
    particleCount: isMobile ? 300 : 800, // Reduced default for performance
    forceStrengthMult: 1.0,
    forceRadiusMult: 1.2,
    speedMult: 1.0,
    glowLevel: isMobile ? 1.0 : 2.0,
    trailLength: isMobile ? 0.2 : 0.15,
    enableCollisions: true,
    performanceMode: isMobile, // Default to performance mode on mobile
    stateChangeRate: 0.05,
    aggregationLevel: 1.0,
    explosionLevel: 1.0,
    vortexLevel: 1.0,
    highDefinition: !isMobile
  });

  const particlesRef = useRef<Particle[]>([]);
  const starsRef = useRef<Star[]>([]);
  const collisionEffectsRef = useRef<CollisionEffect[]>([]);
  const playersRef = useRef<Record<string, Player>>({});
  const forcesRef = useRef<Force[]>([]);
  const mousePos = useRef<{ x: number; y: number } | null>(null);
  const touchStartTime = useRef<number>(0);
  const isLongPress = useRef(false);
  const lastTouchDist = useRef<number | null>(null);
  const isMouseDown = useRef(false);
  const mouseDownTime = useRef<number>(0);
  const lastInteractionPos = useRef<{ x: number, y: number } | null>(null);
  const spawnStartPos = useRef<{ x: number; y: number } | null>(null);
  const touchStartPos = useRef<{ x: number; y: number } | null>(null);
  const shakeRef = useRef<number>(0);

  useEffect(() => {
    if (modes.includes('big-bang')) {
      socketRef.current?.emit('addForce', {
        x: window.innerWidth / 2,
        y: window.innerHeight / 2,
        type: 'universal',
        strength: 600,
        radius: 1200,
        duration: 3000
      });
      
      // Auto-switch to chaos after explosion
      const timer = setTimeout(() => {
        setModes(prev => prev.includes('big-bang') ? [...prev.filter(m => m !== 'big-bang'), 'chaos'] : prev);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [modes]);

  useEffect(() => {
    socketRef.current = io();
    const socket = socketRef.current;

    socket.on('init', ({ playerId, players: initialPlayers, forces: initialForces }) => {
      setPlayerId(playerId);
      setPlayers(initialPlayers);
      setForces(initialForces);
      playersRef.current = initialPlayers;
      forcesRef.current = initialForces;
    });

    socket.on('playerJoined', (player: Player) => {
      setPlayers(prev => {
        const next = { ...prev, [player.id]: player };
        playersRef.current = next;
        return next;
      });
    });

    socket.on('playerMoved', ({ id, x, y }) => {
      setPlayers(prev => {
        if (!prev[id]) return prev;
        const next = { ...prev, [id]: { ...prev[id], x, y } };
        playersRef.current = next;
        return next;
      });
    });

    socket.on('playerLeft', (id) => {
      setPlayers(prev => {
        const { [id]: _, ...rest } = prev;
        playersRef.current = rest;
        return rest;
      });
    });

    socket.on('forceAdded', (force: Force) => {
      setForces(prev => {
        const next = [...prev, force];
        forcesRef.current = next;
        return next;
      });
    });

    socket.on('forceRemoved', (id) => {
      setForces(prev => {
        const next = prev.filter(f => f.id !== id);
        forcesRef.current = next;
        return next;
      });
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const initParticles = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    particlesRef.current = Array.from({ length: config.particleCount }, () => new Particle(canvas.width, canvas.height));
    starsRef.current = Array.from({ length: 100 }, () => new Star(canvas.width, canvas.height));
  }, [config.particleCount]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    };

    window.addEventListener('resize', resize);
    resize();

    let animationFrameId: number;

    const render = () => {
      // FPS Tracking
      const now = performance.now();
      frameCountRef.current++;
      if (now - lastTimeRef.current >= 1000) {
        setFps(frameCountRef.current);
        frameCountRef.current = 0;
        lastTimeRef.current = now;
      }

      if (!isPaused) {
        // Trail effect
        ctx.fillStyle = `rgba(5, 5, 10, ${1 - config.trailLength})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.save();

        // Apply Screen Shake
        if (shakeRef.current > 0.1) {
          const sx = (Math.random() - 0.5) * shakeRef.current;
          const sy = (Math.random() - 0.5) * shakeRef.current;
          ctx.translate(sx, sy);
          shakeRef.current *= 0.9;
        }

        // Background stars
        starsRef.current.forEach(s => s.draw(ctx));
        
        const currentForces = forcesRef.current;
        
        // Update dynamic forces
        currentForces.forEach(f => {
          if (f.behavior === 'pulsate') {
            f.phase = (f.phase || 0) + (f.speed || 0.05);
            const scale = 0.7 + Math.sin(f.phase) * 0.3;
            f.radius = (f.baseRadius || f.radius) * scale;
            f.strength = (f.baseStrength || f.strength) * scale;
          } else if (f.behavior === 'wander') {
            f.x += f.vx || 0;
            f.y += f.vy || 0;
            // Wander freely without hard boundary
            const maxRadius = Math.max(canvas.width, canvas.height) * 2.5; 
            const dx = f.x - canvas.width / 2;
            const dy = f.y - canvas.height / 2;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist > maxRadius) {
              // Respawn near center if too far
              f.x = canvas.width / 2 + (Math.random() - 0.5) * 100;
              f.y = canvas.height / 2 + (Math.random() - 0.5) * 100;
              f.vx = (Math.random() - 0.5) * 4;
              f.vy = (Math.random() - 0.5) * 4;
            }
          } else if (f.behavior === 'orbit') {
            f.phase = (f.phase || 0) + (f.speed || 0.01);
            const orbitRadius = 100;
            const centerX = f.baseX || canvas.width / 2;
            const centerY = f.baseY || canvas.height / 2;
            f.x = centerX + Math.cos(f.phase) * orbitRadius;
            f.y = centerY + Math.sin(f.phase) * orbitRadius;
          }
        });
        
        // Spatial partitioning for collisions
        const grid: Map<number, Particle[]> = new Map();
        const cellSize = 60;
        if (config.enableCollisions) {
          particlesRef.current.forEach(p => {
            const gx = Math.floor(p.x / cellSize);
            const gy = Math.floor(p.y / cellSize);
            const key = (gx << 16) | (gy & 0xFFFF);
            let cell = grid.get(key);
            if (!cell) {
              cell = [];
              grid.set(key, cell);
            }
            cell.push(p);
          });
        }

        // Draw Simulation Boundary
        /*
        const maxRadius = Math.max(canvas.width, canvas.height) * 0.8;
        const boundaryGlow = ctx.createRadialGradient(canvas.width / 2, canvas.height / 2, maxRadius - 20, canvas.width / 2, canvas.height / 2, maxRadius + 20);
        boundaryGlow.addColorStop(0, 'rgba(255, 255, 255, 0)');
        boundaryGlow.addColorStop(0.5, 'rgba(255, 255, 255, 0.05)');
        boundaryGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = boundaryGlow;
        ctx.beginPath();
        ctx.arc(canvas.width / 2, canvas.height / 2, maxRadius + 20, 0, Math.PI * 2);
        ctx.arc(canvas.width / 2, canvas.height / 2, maxRadius - 20, 0, Math.PI * 2, true);
        ctx.fill();
        */

        // Draw Spawn Preview
        if (modes.includes('spawn-particle') && spawnStartPos.current && mousePos.current) {
          ctx.save();
          ctx.strokeStyle = 'rgba(0, 255, 204, 0.5)';
          ctx.setLineDash([5, 5]);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(spawnStartPos.current.x, spawnStartPos.current.y);
          ctx.lineTo(mousePos.current.x, mousePos.current.y);
          ctx.stroke();
          
          // Draw start point
          ctx.fillStyle = '#00ffcc';
          ctx.beginPath();
          ctx.arc(spawnStartPos.current.x, spawnStartPos.current.y, 4, 0, Math.PI * 2);
          ctx.fill();
          
          // Draw arrow head at release point
          const angle = Math.atan2(mousePos.current.y - spawnStartPos.current.y, mousePos.current.x - spawnStartPos.current.x);
          ctx.translate(mousePos.current.x, mousePos.current.y);
          ctx.rotate(angle);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-10, -5);
          ctx.lineTo(-10, 5);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        particlesRef.current.forEach(p => {
          // Apply inter-particle repulsion if enabled
          if (config.enableCollisions) {
            const gx = Math.floor(p.x / cellSize);
            const gy = Math.floor(p.y / cellSize);
            for (let i = -1; i <= 1; i++) {
              for (let j = -1; j <= 1; j++) {
                const key = ((gx + i) << 16) | ((gy + j) & 0xFFFF);
                const cell = grid.get(key);
                if (cell) {
                  cell.forEach(other => {
                    if (p === other) return;
                    
                    const isDarkP = p.type === 'dark-matter';
                    const isDarkO = other.type === 'dark-matter';

                    // Dark matter interaction logic:
                    // It only collides with itself, but exerts a tiny gravitational pull on others
                    if (isDarkP || isDarkO) {
                      const dx = other.x - p.x;
                      const dy = other.y - p.y;
                      const distSq = dx * dx + dy * dy;
                      
                      if (isDarkP && isDarkO) {
                        // Two dark matter particles: collide with each other
                        const minDist = p.size + other.size;
                        if (distSq < minDist * minDist) {
                          // Standard collision logic for dark matter with itself
                          const dist = Math.sqrt(distSq) || 0.1;
                          const overlap = minDist - dist;
                          const nx = dx / dist;
                          const ny = dy / dist;
                          p.x -= nx * overlap * 0.5;
                          p.y -= ny * overlap * 0.5;
                          other.x += nx * overlap * 0.5;
                          other.y += ny * overlap * 0.5;
                          
                          const rvx = other.vx - p.vx;
                          const rvy = other.vy - p.vy;
                          const velAlongNormal = rvx * nx + rvy * ny;
                          if (velAlongNormal < 0) {
                            const j = -(1 + 0.1) * velAlongNormal / (1/p.mass + 1/other.mass);
                            p.vx -= (1/p.mass) * j * nx;
                            p.vy -= (1/p.mass) * j * ny;
                            other.vx += (1/other.mass) * j * nx;
                            other.vy += (1/other.mass) * j * ny;
                          }
                        }
                        return;
                      }

                      if (isDarkP !== isDarkO) {
                        // Subtle gravitational nudge instead of hard collision
                        const influenceRadius = (p.size + other.size) * 12;
                        if (distSq < influenceRadius * influenceRadius) {
                          const dist = Math.sqrt(distSq) || 0.1;
                          // Dark matter exerts a pull on the other particle
                          const pullStrength = 0.01;
                          if (isDarkP) {
                            // p is dark matter, other is pulled towards p
                            other.vx -= (dx / dist) * pullStrength;
                            other.vy -= (dy / dist) * pullStrength;
                          } else {
                            // other is dark matter, p is pulled towards other
                            p.vx += (dx / dist) * pullStrength;
                            p.vy += (dy / dist) * pullStrength;
                          }
                        }
                        return; 
                      }
                    }

                    const dx = other.x - p.x;
                    const dy = other.y - p.y;
                    const distSq = dx * dx + dy * dy;
                    const minDist = p.size + other.size;
                    
                    if (distSq < minDist * minDist) {
                      // Trigger Reaction Logic
                      Particle.handleReaction(p, other, collisionEffectsRef.current, config);

                      const dist = Math.sqrt(distSq) || 0.1;
                      const overlap = minDist - dist;
                      
                      // 1. Resolve Overlap (Static resolution)
                      const totalMass = p.mass + other.mass;
                      const pRatio = other.mass / totalMass;
                      const oRatio = p.mass / totalMass;
                      
                      p.x -= (dx / dist) * overlap * pRatio;
                      p.y -= (dy / dist) * overlap * pRatio;
                      other.x += (dx / dist) * overlap * oRatio;
                      other.y += (dy / dist) * overlap * oRatio;

                      // 2. Realistic Elastic Collision (Conservation of Momentum)
                      // Normal vector
                      const nx = dx / dist;
                      const ny = dy / dist;

                      // Relative velocity
                      const rvx = other.vx - p.vx;
                      const rvy = other.vy - p.vy;

                      // Relative velocity along normal
                      const velAlongNormal = rvx * nx + rvy * ny;

                      // Do not resolve if velocities are separating
                      if (velAlongNormal < 0) {
                        // Combined restitution
                        const e = Math.min(p.restitution, other.restitution);

                        // Impulse scalar
                        let j = -(1 + e) * velAlongNormal;
                        j /= (1 / p.mass + 1 / other.mass);

                        // Apply impulse
                        const impulseX = j * nx;
                        const impulseY = j * ny;

                        p.vx -= (1 / p.mass) * impulseX;
                        p.vy -= (1 / p.mass) * impulseY;
                        other.vx += (1 / other.mass) * impulseX;
                        other.vy += (1 / other.mass) * impulseY;
                      }
                      
                      // Energy exchange and type-specific effects
                      const energyExchange = (p.energy - other.energy) * 0.15;
                      p.energy -= energyExchange;
                      other.energy += energyExchange;

                      // Quarks and Electric particles gain energy on impact
                      if (p.type === 'quark' || p.type === 'electric') p.energy = Math.min(1, p.energy + 0.05);
                      if (other.type === 'quark' || other.type === 'electric') other.energy = Math.min(1, other.energy + 0.05);
                      
                      // Nuclear particles can trigger a small "spark"
                      if (p.type === 'nuclear' || other.type === 'nuclear') {
                        p.energy = Math.min(1, p.energy + 0.1);
                        other.energy = Math.min(1, other.energy + 0.1);
                      }

                      // Trigger visual collision effects
                      if (Math.random() < 0.2) {
                        let effectType: CollisionEffectType = 'transfer';
                        let effectColor = `hsla(${p.hue}, 100%, 70%, 1)`;
                        
                        const isHighEnergy = p.energy > 0.7 || other.energy > 0.7;
                        const isHeavyCollision = p.mass > 15 || other.mass > 15;

                        if (p.type === 'electric' || other.type === 'electric') {
                          effectType = 'sparks';
                          effectColor = '#00ffff';
                        } else if (p.type === 'nuclear' || other.type === 'nuclear') {
                          effectType = 'explosion';
                          effectColor = '#ff3300';
                          if (isHighEnergy) shakeRef.current = Math.max(shakeRef.current, 5);
                        } else if (p.type === 'universal' || other.type === 'universal') {
                          effectType = 'burst';
                          effectColor = '#ff00ff';
                          if (isHighEnergy) shakeRef.current = Math.max(shakeRef.current, 10);
                        } else if (isHeavyCollision && isHighEnergy) {
                          effectType = 'shockwave';
                          effectColor = '#ffffff';
                          shakeRef.current = Math.max(shakeRef.current, 8);
                        } else if (isHighEnergy) {
                          effectType = 'fragment';
                        }
                        
                        collisionEffectsRef.current.push(new CollisionEffect(
                          (p.x + other.x) / 2,
                          (p.y + other.y) / 2,
                          effectType,
                          effectColor,
                          config.highDefinition
                        ));

                        // Particle Fragmentation Logic
                        if (isHighEnergy && isHeavyCollision && Math.random() < 0.3) {
                          const fragmentCount = Math.floor(Math.random() * 3) + 2;
                          const centerX = (p.x + other.x) / 2;
                          const centerY = (p.y + other.y) / 2;
                          
                          for (let i = 0; i < fragmentCount; i++) {
                            const frag = new Particle(canvas.width, canvas.height, Math.random() > 0.5 ? 'quark' : 'energy');
                            frag.x = centerX;
                            frag.y = centerY;
                            const angle = Math.random() * Math.PI * 2;
                            const speed = 2 + Math.random() * 5;
                            frag.vx = Math.cos(angle) * speed;
                            frag.vy = Math.sin(angle) * speed;
                            frag.energy = 0.8;
                            particlesRef.current.push(frag);
                          }
                          
                          // Reduce mass of colliding particles if they fragmented
                          p.mass *= 0.8;
                          other.mass *= 0.8;
                          p.baseSize *= 0.9;
                          other.baseSize *= 0.9;
                        }

                        // Cap effects for performance
                        if (collisionEffectsRef.current.length > (isMobile ? 20 : 60)) {
                          collisionEffectsRef.current.shift();
                        }
                        
                        // Cap particles for performance
                        if (particlesRef.current.length > config.particleCount * 1.5) {
                          particlesRef.current.shift();
                        }
                      }

                      // Matter Transformation Logic
                      // If high energy collision, matter can transform into energy types
                      if (p.energy > 0.8 && other.energy > 0.8) {
                        if (p.type === 'matter' || p.type === 'heavy-atom') {
                          p.type = Math.random() > 0.5 ? 'energy' : 'electric';
                          p.initTypeProps();
                        }
                        if (other.type === 'matter' || other.type === 'heavy-atom') {
                          other.type = Math.random() > 0.5 ? 'energy' : 'electric';
                          other.initTypeProps();
                        }
                      }
                    }
                  });
                }
              }
            }
          }

          p.update(canvas.width, canvas.height, currentForces, config, modes, collisionEffectsRef.current, fps);

          // Quantum Collision Logic
          // Handle reactions
          if (config.enableCollisions) {
            const gx = Math.floor(p.x / cellSize);
            const gy = Math.floor(p.y / cellSize);
            for (let i = -1; i <= 1; i++) {
              for (let j = -1; j <= 1; j++) {
                const key = ((gx + i) << 16) | ((gy + j) & 0xFFFF);
                const cell = grid.get(key);
                if (cell) {
                  cell.forEach(other => {
                    if (p === other) return;
                    const dx = other.x - p.x;
                    const dy = other.y - p.y;
                    const distSq = dx * dx + dy * dy;
                    const minDist = p.size + other.size;
                    
                    if (distSq < minDist * minDist) {
                      Particle.handleReaction(p, other, collisionEffectsRef.current, config);
                    }
                  });
                }
              }
            }
          }

          p.draw(ctx, config, modes);
        });

        // Update and draw collision effects
        collisionEffectsRef.current = collisionEffectsRef.current.filter(effect => {
          const alive = effect.update();
          if (alive) effect.draw(ctx);
          return alive;
        });

        // Draw forces
        ctx.globalCompositeOperation = 'lighter';
        currentForces.forEach(f => {
          if (!Number.isFinite(f.x) || !Number.isFinite(f.y)) return;
          const age = Date.now() - f.createdAt;
          const life = Math.max(0, 1 - age / f.duration);
          
          ctx.save();
          ctx.translate(f.x, f.y);
          
          const color = f.color || '#ffffff';
          const radius = f.radius * life;

          // Unique visual styles based on ForceType
          switch (f.type) {
            case 'electric':
              // Subtle glow instead of lightning lines
              if (Number.isFinite(radius) && radius > 0) {
                const eGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
                eGrad.addColorStop(0, color + '44');
                eGrad.addColorStop(1, 'transparent');
                ctx.fillStyle = eGrad;
                ctx.beginPath();
                ctx.arc(0, 0, radius, 0, Math.PI * 2);
                ctx.fill();
              }
              break;
            case 'nuclear':
              // Pulsing core
              if (Number.isFinite(radius) && radius > 0) {
                const nGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
                nGrad.addColorStop(0, color);
                nGrad.addColorStop(0.2, color + 'aa');
                nGrad.addColorStop(1, 'transparent');
                ctx.fillStyle = nGrad;
                ctx.beginPath();
                ctx.arc(0, 0, radius, 0, Math.PI * 2);
                ctx.fill();
              }
              // Inner core
              ctx.fillStyle = '#ffffff';
              ctx.globalAlpha = 0.3 * life;
              ctx.beginPath();
              ctx.arc(0, 0, radius * 0.2, 0, Math.PI * 2);
              ctx.fill();
              break;
            case 'vortex':
              // Spiraling lines
              ctx.strokeStyle = color;
              ctx.lineWidth = 2;
              for (let i = 0; i < 4; i++) {
                ctx.beginPath();
                const startAngle = (i / 4) * Math.PI * 2 + Date.now() * 0.005;
                for (let a = 0; a < Math.PI * 2; a += 0.2) {
                  const r = (a / (Math.PI * 2)) * radius;
                  const x = Math.cos(startAngle + a) * r;
                  const y = Math.sin(startAngle + a) * r;
                  if (a === 0) ctx.moveTo(x, y);
                  else ctx.lineTo(x, y);
                }
                ctx.stroke();
              }
              break;
            case 'cosmic':
              // Star sparkles
              for (let i = 0; i < 10; i++) {
                const angle = Math.random() * Math.PI * 2;
                const r = Math.random() * radius;
                ctx.fillStyle = '#ffffff';
                ctx.globalAlpha = life * Math.random();
                ctx.fillRect(Math.cos(angle) * r, Math.sin(angle) * r, 2, 2);
              }
              if (Number.isFinite(radius) && radius > 0) {
                const cGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
                cGrad.addColorStop(0, color + '44');
                cGrad.addColorStop(1, 'transparent');
                ctx.fillStyle = cGrad;
                ctx.beginPath();
                ctx.arc(0, 0, radius, 0, Math.PI * 2);
                ctx.fill();
              }
              break;
            default:
              if (Number.isFinite(radius) && radius > 0) {
                const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
                gradient.addColorStop(0, color);
                gradient.addColorStop(1, 'transparent');
                ctx.globalAlpha = life * 0.6;
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(0, 0, radius, 0, Math.PI * 2);
                ctx.fill();
              }
          }
          
          ctx.globalAlpha = 1;
          ctx.restore();

          // Visual Indicator on hover/proximity
          if (mousePos.current) {
            const dx = f.x - mousePos.current.x;
            const dy = f.y - mousePos.current.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            if (dist < f.radius + 50) {
              const energyConfig = ENERGY_TYPES.find(e => e.id === f.type);
              const remaining = Math.max(0, f.duration - age);
              
              ctx.save();
              
              // Draw info box
              const behaviorLabel = f.behavior === 'pulsate' ? 'สั่นสะเทือน' : (f.behavior === 'wander' ? 'พเนจร' : (f.behavior === 'orbit' ? 'โคจร' : 'คงที่'));
              const label = `${energyConfig?.label || f.type} (${behaviorLabel})`;
              const timeLabel = `${(remaining / 1000).toFixed(1)}s`;
              const radiusLabel = `${Math.round(f.radius)}px`;
              
              ctx.font = 'bold 12px Outfit';
              const textWidth = Math.max(
                ctx.measureText(label).width,
                ctx.measureText(timeLabel).width,
                ctx.measureText(radiusLabel).width
              );
              
              const boxW = textWidth + 20;
              const boxH = 50;
              const boxX = f.x + 10;
              const boxY = f.y - f.radius - boxH - 10;
              
              // Draw background
              ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
              ctx.roundRect(boxX, boxY, boxW, boxH, 8);
              ctx.fill();
              
              // Draw text
              ctx.fillStyle = '#ffffff';
              ctx.textAlign = 'left';
              ctx.fillText(label, boxX + 10, boxY + 18);
              ctx.font = '10px Outfit';
              ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
              ctx.fillText(`เวลา: ${timeLabel}`, boxX + 10, boxY + 32);
              ctx.fillText(`รัศมี: ${radiusLabel}`, boxX + 10, boxY + 44);
              
              ctx.restore();
            }
          }
        });

        ctx.restore(); // Restore Zoom transform
        ctx.globalCompositeOperation = 'source-over';
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [initParticles, isPaused, modes, config]);

  const handleInteraction = (x: number, y: number, isLong: boolean, isMove: boolean, chargeVal: number = 0, isRelease: boolean = false) => {
    if (activeEnergies.length === 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    if (isRelease) {
      // Release explosion
      shakeRef.current = 10;
      
      const effectColor = '#ffffff';
      
      collisionEffectsRef.current.push(new CollisionEffect(x, y, 'explosion', effectColor, config.highDefinition));
      collisionEffectsRef.current.push(new CollisionEffect(x, y, 'shockwave', effectColor, config.highDefinition));
      
      // Create temporary force field
      const strength = 300 * config.forceStrengthMult;
      const radius = 250 * config.forceRadiusMult;
      const forceDuration = 5000;
      
      const types: ForceType[] = ['attractor', 'repulsor', 'vortex'];
      const type = types[Math.floor(Math.random() * types.length)];

      socketRef.current?.emit('addForce', {
        x: x,
        y: y,
        type: type,
        strength: strength,
        radius: radius,
        duration: forceDuration,
        color: type === 'attractor' ? '#00ff00' : (type === 'repulsor' ? '#ff6600' : '#00ffff'),
        behavior: 'pulsate'
      });
    }

    activeEnergies.forEach((energyType, index) => {
      let strength = 80;
      let radius = 300;
      let duration = 2000;

      if (isMove) {
        strength = 40;
        radius = 200;
        duration = 500;
      } else if (isLong) {
        strength = 180;
        radius = 450;
        duration = 4000;
      }

      // Slightly offset multiple energies
      const offsetX = activeEnergies.length > 1 ? (Math.random() - 0.5) * 40 : 0;
      const offsetY = activeEnergies.length > 1 ? (Math.random() - 0.5) * 40 : 0;

      const energyConfig = ENERGY_TYPES.find(e => e.id === energyType);

      const phase = Math.random() * Math.PI * 2;
      const speed = selectedBehavior === 'pulsate' ? 0.05 + Math.random() * 0.1 : (selectedBehavior === 'orbit' ? 0.01 + Math.random() * 0.02 : 0.02 + Math.random() * 0.05);
      const vx = (Math.random() - 0.5) * 4;
      const vy = (Math.random() - 0.5) * 4;

      socketRef.current?.emit('addForce', {
        x: x + offsetX,
        y: y + offsetY,
        type: energyType,
        strength: strength * config.forceStrengthMult,
        radius: radius * config.forceRadiusMult,
        duration: duration,
        color: energyConfig?.color,
        behavior: selectedBehavior,
        phase,
        speed,
        baseRadius: radius * config.forceRadiusMult,
        baseStrength: strength * config.forceStrengthMult,
        baseX: x + offsetX,
        baseY: y + offsetY,
        vx,
        vy
      });
    });

    socketRef.current?.emit('move', { x: x, y: y });

    // Energy transformation on touch/interaction
    if (!isMove && activeEnergies.length > 0) {
      particlesRef.current.forEach(p => {
        const dx = p.x - x;
        const dy = p.y - y;
        const distSq = dx * dx + dy * dy;
        const interactionRadius = 120 * config.forceRadiusMult;
        
        if (distSq < interactionRadius * interactionRadius) {
          // Transform particle type based on active energy with some probability
          if (Math.random() < 0.15) {
            const particleTypeMap: Record<string, ParticleType> = {
              'electric': 'electric',
              'nuclear': 'nuclear',
              'atomic': 'energy',
              'matter': 'matter',
              'cosmic': 'cosmic',
              'universal': 'universal',
              'light-atom': 'light-atom',
              'heavy-atom': 'heavy-atom',
              'neutral': 'neutral',
              'dark-matter': 'dark-matter',
              'quark': 'quark'
            };
            
            const newType = particleTypeMap[activeEnergies[0]];
            if (newType && p.type !== newType) {
              p.type = newType;
              p.initTypeProps();
              p.energy = Math.min(1, p.energy + 0.3);
              
              collisionEffectsRef.current.push(new CollisionEffect(
                p.x, 
                p.y, 
                'transition', 
                p.color, 
                config.highDefinition
              ));
            }
          }
        }
      });
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    // Only handle simulation if touching the canvas directly or its container background
    const target = e.target as HTMLElement;
    if (target.tagName !== 'CANVAS' && !target.classList.contains('interaction-layer')) return;

    e.preventDefault();
    touchStartTime.current = Date.now();
    isLongPress.current = false;
    
    if (e.touches.length === 1) {
      touchStartPos.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      lastInteractionPos.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      mousePos.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const target = e.target as HTMLElement;
    if (target.tagName !== 'CANVAS' && !target.classList.contains('interaction-layer')) return;
    
    e.preventDefault();
    if (e.touches.length === 1) {
      const touch = e.touches[0];
      mousePos.current = { x: touch.clientX, y: touch.clientY };
      handleInteraction(touch.clientX, touch.clientY, false, true);
      lastInteractionPos.current = { x: touch.clientX, y: touch.clientY };
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const target = e.target as HTMLElement;
    if (target.tagName !== 'CANVAS' && !target.classList.contains('interaction-layer')) return;

    if (e.touches.length === 0) {
      const duration = Date.now() - touchStartTime.current;

      // Swipe detection
      if (e.changedTouches.length === 1 && touchStartPos.current) {
        const touch = e.changedTouches[0];
        const dx = touch.clientX - touchStartPos.current.x;
        const dy = touch.clientY - touchStartPos.current.y;

        // Horizontal swipe: dx > 80px, dy < 60px, duration < 300ms
        if (Math.abs(dx) > 80 && Math.abs(dy) < 60 && duration < 300) {
          cycleMode(dx > 0 ? 'prev' : 'next');
          // Reset refs to prevent other actions
          spawnStartPos.current = null;
          touchStartPos.current = null;
          lastInteractionPos.current = null;
          return;
        }
      }

      const touch = e.changedTouches[0];
      handleInteraction(touch.clientX, touch.clientY, duration > 500, false, 0, true);
      
      mousePos.current = null;
      spawnStartPos.current = null;
      touchStartPos.current = null;
      lastInteractionPos.current = null;
    }
  };

  const changeAllParticles = (type: ParticleType) => {
    particlesRef.current.forEach(p => {
      p.type = type;
      p.initTypeProps();
    });
  };

  const cycleMode = useCallback((direction: 'next' | 'prev') => {
    const allModeIds = MODES.map(m => m.id);
    const currentPrimary = modes[0];
    let currentIndex = allModeIds.indexOf(currentPrimary);
    if (currentIndex === -1) currentIndex = 0;
    
    let nextIndex;
    if (direction === 'next') {
      nextIndex = (currentIndex + 1) % allModeIds.length;
    } else {
      nextIndex = (currentIndex - 1 + allModeIds.length) % allModeIds.length;
    }
    
    const nextModeId = allModeIds[nextIndex];
    setModes([nextModeId]);
    shakeRef.current = 5; // Subtle feedback
  }, [modes]);

  const toggleEnergy = (type: ForceType) => {
    setActiveEnergies(prev => 
      prev.includes(type) 
      ? prev.filter(t => t !== type) 
      : [...prev, type]
    );
    
    // Also change all particles to this type if it's a particle type
    const particleTypeMap: Record<string, ParticleType> = {
      'electric': 'electric',
      'nuclear': 'nuclear',
      'atomic': 'energy',
      'matter': 'matter',
      'cosmic': 'cosmic',
      'universal': 'universal',
      'light-atom': 'light-atom',
      'heavy-atom': 'heavy-atom',
      'neutral': 'neutral',
      'dark-matter': 'dark-matter',
      'antimatter': 'antimatter',
      'plasma': 'plasma',
      'photon': 'photon'
    };
    
    if (particleTypeMap[type]) {
      changeAllParticles(particleTypeMap[type]);
    }
  };

  const applyPreset = (p: typeof PRESETS[0]) => {
    setActiveEnergies(p.energies as ForceType[]);
    setModes([p.mode]);
  };

  const resetSimulation = () => {
    initParticles();
    setForces([]);
    forcesRef.current = [];
  };

  return (
    <div 
      className="relative w-full h-screen select-none outline-none overflow-hidden bg-[#05050a] touch-none interaction-layer"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onMouseDown={(e) => {
        const target = e.target as HTMLElement;
        if (target.tagName !== 'CANVAS' && !target.classList.contains('interaction-layer')) return;

        isMouseDown.current = true;
        mouseDownTime.current = Date.now();
        lastInteractionPos.current = { x: e.clientX, y: e.clientY };
        mousePos.current = { x: e.clientX, y: e.clientY };
      }}
      onMouseMove={(e) => {
        mousePos.current = { x: e.clientX, y: e.clientY };

        if (isMouseDown.current) {
          const target = e.target as HTMLElement;
          if (target.tagName !== 'CANVAS' && !target.classList.contains('interaction-layer')) return;
          handleInteraction(e.clientX, e.clientY, false, true);
        }
        lastInteractionPos.current = { x: e.clientX, y: e.clientY };
      }}
      onMouseUp={(e) => {
        if (isMouseDown.current) {
          const duration = Date.now() - mouseDownTime.current;
          handleInteraction(e.clientX, e.clientY, duration > 500, false, 0, true);
        }
        isMouseDown.current = false;
        spawnStartPos.current = null;
        lastInteractionPos.current = null;
      }}
      onMouseLeave={() => {
        mousePos.current = null;
        isMouseDown.current = false;
      }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 block" />

      {/* Mobile UI Overlay */}
      <div className="absolute inset-0 pointer-events-none p-4 flex flex-col justify-between">
        {/* Header */}
        <div className="flex justify-between items-start">
          <AnimatePresence>
            {isTopMenuOpen && (
              <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white/5 backdrop-blur-md p-3 rounded-2xl border border-white/10 shadow-2xl pointer-events-auto"
              >
                <h1 className="text-xl font-black italic cosmic-title glow-text leading-none">COSMIC FLOW</h1>
                <p className="text-[8px] uppercase tracking-[0.4em] text-white/40 mt-1">ห้องทดลองพลังงานและสสาร</p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex gap-2 pointer-events-auto">

            <button 
              onClick={(e) => { e.stopPropagation(); setIsTopMenuOpen(!isTopMenuOpen); }}
              className={`w-10 h-10 rounded-full bg-white/5 backdrop-blur-md border border-white/10 flex items-center justify-center text-white transition-all duration-300 shadow-lg hover:bg-white/10`}
              title={isTopMenuOpen ? "ซ่อนเมนูบน" : "แสดงเมนูบน"}
            >
              <Layers size={18} className={isTopMenuOpen ? "text-cyan-400" : "text-white/40"} />
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); setIsPaused(!isPaused); }}
              className={`w-10 h-10 rounded-full border flex items-center justify-center text-white transition-all duration-300 shadow-lg ${isPaused ? 'bg-white/10 border-white/20 shadow-white/5' : 'bg-white/5 backdrop-blur-md border border-white/10 hover:bg-white/10'}`}
            >
              {isPaused ? <Play size={18} className="fill-current" /> : <Pause size={18} />}
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); resetSimulation(); }}
              className="px-4 h-10 rounded-full bg-white/5 backdrop-blur-md border border-white/10 flex items-center gap-2 text-white hover:bg-white/10 active:scale-95 transition-all duration-300 shadow-lg"
              title="รีเซ็ตระบบ"
            >
              <RefreshCcw size={18} />
              <span className="text-[10px] font-bold hidden sm:inline">รีเซ็ตระบบ</span>
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); setShowSettings(!showSettings); }}
              className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all active:scale-90 pointer-events-auto ${
                showSettings ? 'bg-white/10 border-white/20 text-white' : 'bg-white/5 backdrop-blur-md border border-white/10 text-white/60'
              }`}
            >
              <Settings size={18} />
            </button>
          </div>
        </div>

        {/* Bottom Controls */}
        <div className="flex flex-col gap-4 pointer-events-auto">
          <div className="flex justify-end mb-2">
            <button 
              onClick={(e) => { e.stopPropagation(); setIsBottomMenuOpen(!isBottomMenuOpen); }}
              className="w-10 h-10 rounded-full bg-white/5 backdrop-blur-md border border-white/10 flex items-center justify-center text-white shadow-xl hover:bg-white/10"
              title={isBottomMenuOpen ? "ซ่อนเมนูล่าง" : "แสดงเมนูล่าง"}
            >
              <Activity size={18} className={isBottomMenuOpen ? "text-cyan-400" : "text-white/40"} />
            </button>
          </div>

          <AnimatePresence>
            {isBottomMenuOpen && (
              <motion.div 
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 50 }}
                className="flex flex-col gap-4"
              >
                {/* Behavior Selector */}
                <div className="flex flex-col gap-2 pointer-events-auto">
                  <span className="text-[8px] uppercase tracking-widest text-white/40 ml-2">พฤติกรรมสนามพลัง</span>
                  <div className="flex gap-2">
                    {BEHAVIORS.map((b) => (
                      <button
                        key={b.id}
                        onClick={(e) => { e.stopPropagation(); setSelectedBehavior(b.id); }}
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border transition-all active:scale-95 pointer-events-auto relative overflow-hidden backdrop-blur-xl ${
                          selectedBehavior === b.id 
                          ? 'bg-white/10 border-white/40 text-white shadow-[0_0_20px_rgba(255,255,255,0.1)]' 
                          : 'bg-white/5 border-white/5 text-white/40 hover:bg-white/10'
                        }`}
                      >
                        {selectedBehavior === b.id && (
                          <motion.div 
                            layoutId="behavior-active-glow"
                            className="absolute inset-0 bg-white/5"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                          />
                        )}
                        <span className="relative z-10">{b.icon}</span>
                        <span className="text-[9px] font-bold uppercase tracking-widest relative z-10">{b.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Energy Selector */}
                <div className="flex flex-col gap-2 pointer-events-auto">
                  <div className="flex justify-between items-end px-2">
                    <span className="text-[8px] font-black uppercase tracking-[0.2em] text-white/30">ธาตุพลังงาน</span>
                    {activeEnergies.length > 0 && (
                      <div className="flex -space-x-2">
                        {activeEnergies.map((id, idx) => {
                          const energy = ENERGY_TYPES.find(e => e.id === id);
                          return (
                            <motion.div 
                              initial={{ scale: 0, x: 20 }}
                              animate={{ scale: 1, x: 0 }}
                              key={id} 
                              className="w-6 h-6 rounded-full bg-black/60 border border-white/20 flex items-center justify-center backdrop-blur-sm shadow-lg"
                              style={{ zIndex: activeEnergies.length - idx, color: energy?.color }}
                            >
                              {energy?.icon && React.cloneElement(energy.icon as React.ReactElement, { size: 10 })}
                            </motion.div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  
                  <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar snap-x">
                    {ENERGY_TYPES.map((e) => {
                      const isActive = activeEnergies.includes(e.id);
                      return (
                        <button
                          key={e.id}
                          onClick={(e_obj) => { e_obj.stopPropagation(); toggleEnergy(e.id); }}
                          onMouseEnter={() => setHoveredEnergy(e.id)}
                          onMouseLeave={() => setHoveredEnergy(null)}
                          onTouchStart={() => setHoveredEnergy(e.id)}
                          onTouchEnd={() => setTimeout(() => setHoveredEnergy(null), 1500)}
                          className={`flex-shrink-0 snap-start flex flex-col items-center justify-center gap-1 p-2 min-w-[76px] min-h-[68px] rounded-2xl border transition-all duration-300 active:scale-90 pointer-events-auto relative overflow-hidden group backdrop-blur-xl ${
                            isActive 
                            ? 'bg-white/10 border-white/20 text-white shadow-[0_0_30px_rgba(255,255,255,0.05)]' 
                            : 'bg-white/2 border-white/5 text-white/30 hover:bg-white/5 hover:border-white/10'
                          }`}
                        >
                          {isActive && (
                            <motion.div 
                              layoutId="energy-active-glow"
                              className="absolute inset-0 opacity-20 blur-xl"
                              style={{ backgroundColor: e.color }}
                            />
                          )}
                          <div 
                            className={`transition-all duration-300 ${isActive ? 'scale-125' : 'group-hover:scale-110'}`}
                            style={{ 
                              color: isActive ? e.color : 'inherit',
                              filter: isActive ? `drop-shadow(0 0 5px ${e.color})` : 'none'
                            }}
                          >
                            {e.icon}
                          </div>
                          <span className={`text-[9px] font-black uppercase tracking-tighter transition-colors ${isActive ? 'text-white' : 'text-white/40'}`}>
                            {e.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Energy Tooltip / Info */}
                  <AnimatePresence mode="wait">
                    {hoveredEnergy && (
                      <motion.div 
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 5 }}
                        className="mx-2 p-2 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl"
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <div style={{ color: ENERGY_TYPES.find(e => e.id === hoveredEnergy)?.color }}>
                            {ENERGY_TYPES.find(e => e.id === hoveredEnergy)?.icon}
                          </div>
                          <span className="text-[10px] font-bold text-white uppercase tracking-wider">
                            {ENERGY_TYPES.find(e => e.id === hoveredEnergy)?.label}
                          </span>
                        </div>
                        <p className="text-[9px] text-white/60 leading-relaxed">
                          {ENERGY_TYPES.find(e => e.id === hoveredEnergy)?.desc}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Presets */}
                <div className="flex gap-2 overflow-x-auto pb-2 pointer-events-auto no-scrollbar">
                  {PRESETS.map((p) => (
                    <button
                      key={p.name}
                      onClick={(e) => { e.stopPropagation(); applyPreset(p); }}
                      className="flex-shrink-0 px-3 py-1.5 rounded-lg bg-white/5 backdrop-blur-md border border-white/10 text-white/60 text-[9px] font-bold uppercase tracking-wider hover:bg-white/10 transition-all pointer-events-auto"
                    >
                      {p.name}
                    </button>
                  ))}
                </div>

                {/* Mode Selector (Scrollable) */}
                <div className="flex flex-col gap-2">
                  <div className="flex gap-2 overflow-x-auto pb-2 pointer-events-auto no-scrollbar snap-x">
                    {MODES.map((m) => {
                      const isActive = modes.includes(m.id);
                      return (
                        <button
                          key={m.id}
                          onMouseEnter={() => setHoveredMode(m.id)}
                          onMouseLeave={() => setHoveredMode(null)}
                          onTouchStart={() => setHoveredMode(m.id)}
                          onTouchEnd={() => setTimeout(() => setHoveredMode(null), 1500)}
                          onClick={(e) => {
                            e.stopPropagation();
                            setModes(prev => {
                              if (prev.includes(m.id)) {
                                return prev.length > 1 ? prev.filter(id => id !== m.id) : prev;
                              } else {
                                return [...prev, m.id];
                              }
                            });
                          }}
                          className={`flex-shrink-0 snap-start flex items-center gap-2 px-5 py-2.5 rounded-full border transition-all duration-300 active:scale-90 pointer-events-auto relative overflow-hidden group backdrop-blur-xl ${
                            isActive 
                            ? 'bg-white/10 border-white/40 text-white shadow-[0_0_30px_rgba(255,255,255,0.1)]' 
                            : 'bg-white/5 border-white/5 text-white/40 hover:bg-white/10'
                          }`}
                        >
                          {isActive && (
                            <motion.div 
                              layoutId="mode-active-pill"
                              className="absolute inset-0 bg-white/5"
                              transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                            />
                          )}
                          <span className="relative z-10">{m.icon}</span>
                          <span className="text-[10px] font-black uppercase tracking-[0.15em] relative z-10">{m.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Mode Tooltip */}
                  <AnimatePresence mode="wait">
                    {hoveredMode && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.95, y: 5 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 5 }}
                        className="mx-2 p-2 rounded-xl bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl"
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <div className="text-cyan-400">
                            {MODES.find(m => m.id === hoveredMode)?.icon}
                          </div>
                          <span className="text-[10px] font-black text-white uppercase tracking-widest">
                            {MODES.find(m => m.id === hoveredMode)?.label}
                          </span>
                        </div>
                        <p className="text-[9px] text-white/50 leading-relaxed font-medium">
                          {MODES.find(m => m.id === hoveredMode)?.desc}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Stats Bar */}
                <div className="flex justify-between items-center bg-white/5 backdrop-blur-md p-3 rounded-2xl border border-white/10 shadow-xl">
                  <div className="flex gap-4">
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-[#00ffcc]">{config.particleCount}</span>
                      <span className="text-[8px] uppercase text-white/30">อนุภาค</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-[#ff3300]">{forces.length}</span>
                      <span className="text-[8px] uppercase text-white/30">สนามพลัง</span>
                    </div>
                  </div>
                  <div className="text-[8px] uppercase tracking-[0.2em] text-white/20">
                    {modes.map(id => MODES.find(m => m.id === id)?.label).join(' + ')}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Settings Panel */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            className="absolute top-0 right-0 w-full max-w-[280px] h-full bg-white/5 backdrop-blur-3xl border-l border-white/10 p-6 pointer-events-auto flex flex-col gap-6 overflow-y-auto shadow-2xl"
          >
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-bold uppercase tracking-widest text-white/80">การตั้งค่า</h2>
              <button onClick={() => setShowSettings(false)} className="text-white/40 hover:text-white">✕</button>
            </div>

            <div className="space-y-6">
              <div className="bg-white/5 p-3 rounded-xl border border-white/10">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] uppercase text-white/40">Performance</span>
                  <span className={`text-[10px] font-bold ${fps > 45 ? 'text-green-400' : fps > 25 ? 'text-yellow-400' : 'text-red-400'}`}>{fps} FPS</span>
                </div>
                <button 
                  onClick={() => setConfig({...config, performanceMode: !config.performanceMode})}
                  className={`w-full py-2 rounded-lg text-[10px] font-bold transition-all ${config.performanceMode ? 'bg-cyan-500/20 border border-cyan-500/50 text-cyan-400' : 'bg-white/5 border border-white/10 text-white/40'}`}
                >
                  {config.performanceMode ? 'PERFORMANCE MODE: ON' : 'PERFORMANCE MODE: OFF'}
                </button>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[10px] uppercase text-white/40">
                  <span>ความหนาแน่นอนุภาค</span>
                  <span>{config.particleCount}</span>
                </div>
                <input 
                  type="range" min="100" max="3000" step="100"
                  value={config.particleCount}
                  onChange={(e) => setConfig({...config, particleCount: parseInt(e.target.value)})}
                  className="w-full accent-[#00ffcc]"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[10px] uppercase text-white/40">
                  <span>ความแรงของพลังงาน</span>
                  <span>{config.forceStrengthMult.toFixed(1)}x</span>
                </div>
                <input 
                  type="range" min="0.1" max="5.0" step="0.1"
                  value={config.forceStrengthMult}
                  onChange={(e) => setConfig({...config, forceStrengthMult: parseFloat(e.target.value)})}
                  className="w-full accent-[#ff3300]"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[10px] uppercase text-white/40">
                  <span>รัศมีสนามพลัง</span>
                  <span>{config.forceRadiusMult.toFixed(1)}x</span>
                </div>
                <input 
                  type="range" min="0.5" max="5.0" step="0.1"
                  value={config.forceRadiusMult}
                  onChange={(e) => setConfig({...config, forceRadiusMult: parseFloat(e.target.value)})}
                  className="w-full accent-[#00ffff]"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[10px] uppercase text-white/40">
                  <span>ความเร็วการจำลอง</span>
                  <span>{config.speedMult.toFixed(1)}x</span>
                </div>
                <input 
                  type="range" min="0.1" max="3.0" step="0.1"
                  value={config.speedMult}
                  onChange={(e) => setConfig({...config, speedMult: parseFloat(e.target.value)})}
                  className="w-full accent-[#6600ff]"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[10px] uppercase text-white/40">
                  <span>ความสว่าง (Glow)</span>
                  <span>{config.glowLevel.toFixed(1)}</span>
                </div>
                <input 
                  type="range" min="0" max="8.0" step="0.5"
                  value={config.glowLevel}
                  onChange={(e) => setConfig({...config, glowLevel: parseFloat(e.target.value)})}
                  className="w-full accent-[#ffff00]"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[10px] uppercase text-white/40">
                  <span>อัตราการแปรสภาพ</span>
                  <span>{(config.stateChangeRate * 100).toFixed(0)}%</span>
                </div>
                <input 
                  type="range" min="0" max="1.0" step="0.01"
                  value={config.stateChangeRate}
                  onChange={(e) => setConfig({...config, stateChangeRate: parseFloat(e.target.value)})}
                  className="w-full accent-[#00ffcc]"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[10px] uppercase text-white/40">
                  <span>ระดับการรวมตัว/ระเบิด</span>
                  <span>{config.aggregationLevel.toFixed(1)}x</span>
                </div>
                <input 
                  type="range" min="0" max="5.0" step="0.1"
                  value={config.aggregationLevel}
                  onChange={(e) => setConfig({...config, aggregationLevel: parseFloat(e.target.value), explosionLevel: parseFloat(e.target.value)})}
                  className="w-full accent-[#ffcc00]"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[10px] uppercase text-white/40">
                  <span>ระดับพายุน้ำวน</span>
                  <span>{config.vortexLevel.toFixed(1)}x</span>
                </div>
                <input 
                  type="range" min="0" max="5.0" step="0.1"
                  value={config.vortexLevel}
                  onChange={(e) => setConfig({...config, vortexLevel: parseFloat(e.target.value)})}
                  className="w-full accent-[#6600ff]"
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase text-white/40">การชนกันของอะตอม</span>
                <button 
                  onClick={() => setConfig({...config, enableCollisions: !config.enableCollisions})}
                  className={`w-10 h-5 rounded-full transition-all ${config.enableCollisions ? 'bg-[#00ffcc]' : 'bg-white/10'}`}
                >
                  <div className={`w-3 h-3 bg-white rounded-full transition-all ${config.enableCollisions ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <button 
                onClick={() => {
                  socketRef.current?.emit('clearForces');
                  setForces([]);
                  forcesRef.current = [];
                }}
                className="w-full py-3 rounded-xl bg-white/10 border border-white/20 text-white/80 text-[10px] font-bold uppercase tracking-widest hover:bg-white/20 transition-all"
              >
                ล้างสนามพลังทั้งหมด
              </button>

              <div className="mt-auto pt-6 border-t border-white/5 text-[8px] text-white/20 text-center uppercase tracking-widest">
                Cosmic Engine v3.0.0
              </div>
              <div className="pt-4 border-t border-white/10">
                <button 
                  onClick={resetSimulation}
                  className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white/80 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all"
                >
                  <RefreshCcw size={14} />
                  รีเซ็ตระบบทั้งหมด
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
