export interface Point {
  x: number;
  y: number;
}

export interface Player {
  id: string;
  x: number;
  y: number;
  color: string;
}

export type ParticleType = 
  // Basic Elements
  'fire' | 'water' | 'air' | 'earth' | 'ice' | 'lightning' | 'light' | 'darkness' |
  // Physics Energy
  'heat' | 'electric' | 'magnetic' | 'plasma' | 'gravity' | 'shockwave' | 'sonic' | 'pressure' |
  // Atomic
  'proton' | 'neutron' | 'electron' | 'ion' | 'photon' | 'atomic-nucleus' |
  // Quantum
  'quark' | 'boson' | 'neutrino' | 'quantum-foam' | 'higgs-field' | 'quantum-matter' |
  // Special
  'energy-crystal' | 'liquid-metal' | 'radiation-fog' | 'toxic-gas' | 'antimatter' | 'dense-matter' | 'dark-matter' | 'dark-energy' |
  // Cosmic
  'solar' | 'lunar' | 'cosmic-ray' | 'stardust' | 'nebula' | 'black-hole' | 'supernova' | 'cosmic-storm' |
  // Bio/Aura
  'bio-energy' | 'aura' | 'psychic' | 'regeneration' | 'energy-shield' | 'pulse-wave' |
  // Legacy/Internal
  'energy' | 'matter' | 'light-atom' | 'heavy-atom' | 'neutral' | 'nuclear' | 'cosmic' | 'universal';

export type ForceType = 
  'attractor' | 'repulsor' | 'vortex' | 'dispersion' | 'central' | 'electric' | 'nuclear' | 'atomic' | 'matter' | 'cosmic' | 'universal' | 'field' | 'transform' | 'light-atom' | 'heavy-atom' | 'neutral' | 'dark-matter' | 'quark' | 'antimatter' | 'plasma' | 'void' | 'gravity-wave' | 'photon' |
  'fire' | 'water' | 'air' | 'earth' | 'ice' | 'lightning' | 'light' | 'darkness' | 'magnetic' | 'gravity' | 'shockwave' | 'sonic' | 'pressure' | 'radiation' | 'bio' | 'aura' | 'psychic';

export type SimulationMode = 'static' | 'chaos' | 'aggregation' | 'explosion' | 'vortex' | 'transformation' | 'big-bang' | 'neural-network' | 'zoom' | 'pan' | 'spawn-particle' | 'black-hole' | 'supernova' | 'nebula' | 'galaxy' | 'wormhole' | 'pulsar' | 'dark-energy' | 'quantum';

export interface QuantumState {
  spin: number; // -1 to 1
  phase: number; // 0 to 2PI
  coherence: number; // 0 to 1
  energyLevel: number; // 0 to 5
  entangledWith: string | null; // ID of another particle
  probabilityCloud: number; // 0 to 1
  isCollapsed: boolean;
}

export interface Force {
  id: string;
  x: number;
  y: number;
  type: ForceType;
  strength: number;
  radius: number;
  createdAt: number;
  duration: number;
  color?: string;
  // Dynamic properties
  behavior?: 'static' | 'pulsate' | 'wander' | 'orbit';
  phase?: number;
  speed?: number;
  baseRadius?: number;
  baseStrength?: number;
  baseX?: number;
  baseY?: number;
  vx?: number;
  vy?: number;
}

export class Star {
  x: number;
  y: number;
  baseSize: number;
  opacity: number;
  pulse: number;
  pulseSpeed: number;
  twinkleOffset: number;

  constructor(width: number, height: number) {
    this.x = Math.random() * width;
    this.y = Math.random() * height;
    this.baseSize = Math.random() * 1.5 + 0.5;
    this.opacity = Math.random() * 0.5 + 0.2;
    this.pulse = Math.random() * Math.PI * 2;
    this.pulseSpeed = 0.005 + Math.random() * 0.02;
    this.twinkleOffset = Math.random() * 100;
  }

  draw(ctx: CanvasRenderingContext2D) {
    this.pulse += this.pulseSpeed;
    
    // Twinkle effect: vary opacity and size subtly
    const twinkle = Math.sin(this.pulse + this.twinkleOffset);
    const currentOpacity = this.opacity * (0.6 + twinkle * 0.4);
    const currentSize = this.baseSize * (0.8 + twinkle * 0.2);
    
    // Add a very subtle glow for larger stars
    if (this.baseSize > 1.2) {
      ctx.shadowBlur = 4 * (0.5 + twinkle * 0.5);
      ctx.shadowColor = 'rgba(255, 255, 255, 0.5)';
    } else {
      ctx.shadowBlur = 0;
    }

    ctx.fillStyle = `rgba(255, 255, 255, ${currentOpacity})`;
    ctx.beginPath();
    ctx.arc(this.x, this.y, currentSize, 0, Math.PI * 2);
    ctx.fill();
    
    // Reset shadow
    ctx.shadowBlur = 0;
  }
}

export type CollisionEffectType = 'sparks' | 'explosion' | 'transfer' | 'burst' | 'fragment' | 'shockwave' | 'excitation' | 'emission' | 'absorption' | 'tunneling' | 'entanglement' | 'decoherence' | 'transition' | 'interference' | 'electric' | 'steam' | 'plasma' | 'annihilation' | 'fusion' | 'freeze' | 'light' | 'darkness' | 'bio' | 'aura' | 'psychic';

export interface CollisionResult {
  id: string;
  timestamp: number;
  typeA: ParticleType;
  typeB?: ParticleType;
  outcome: string;
  energyChange: number;
  stability: number; // 0 to 1
  newParticles: number;
  events: CollisionEffectType[];
  description: string;
}

export class CollisionEffect {
  x: number;
  y: number;
  type: CollisionEffectType;
  life: number; // 1.0 to 0.0
  maxLife: number;
  color: string;
  particles: { x: number; y: number; vx: number; vy: number; size: number; alpha: number; rotation?: number; rotationSpeed?: number }[] = [];

  constructor(x: number, y: number, type: CollisionEffectType, color: string, isHD: boolean = true) {
    this.x = x;
    this.y = y;
    this.type = type;
    this.color = color;
    this.life = 1.0;
    
    const densityMult = isHD ? 1.0 : 0.4;
    
    switch(type) {
      case 'explosion': this.maxLife = 50; break;
      case 'sparks': this.maxLife = 35; break;
      case 'burst': this.maxLife = 45; break;
      case 'fragment': this.maxLife = 40; break;
      case 'shockwave': this.maxLife = 30; break;
      case 'transfer': this.maxLife = 25; break;
      case 'excitation': this.maxLife = 40; break;
      case 'emission': this.maxLife = 30; break;
      case 'absorption': this.maxLife = 30; break;
      case 'tunneling': this.maxLife = 20; break;
      case 'entanglement': this.maxLife = 80; break;
      case 'decoherence': this.maxLife = 55; break;
      case 'transition': this.maxLife = 60; break;
      case 'interference': this.maxLife = 70; break;
      default: this.maxLife = 30;
    }
    
    this.initParticles(densityMult);
  }

  initParticles(densityMult: number) {
    const type = this.type;
    if (type === 'sparks') {
      const count = Math.floor(18 * densityMult);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 4 + Math.random() * 10;
        this.particles.push({
          x: 0,
          y: 0,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 0.5 + Math.random() * 2.5,
          alpha: 1.0
        });
      }
    } else if (type === 'explosion') {
      const count = Math.floor(30 * densityMult);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 8;
        this.particles.push({
          x: 0,
          y: 0,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 3 + Math.random() * 7,
          alpha: 1.0
        });
      }
    } else if (type === 'burst') {
      const count = Math.floor(25 * densityMult);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 6 + Math.random() * 12;
        this.particles.push({
          x: 0,
          y: 0,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 1.5 + Math.random() * 4,
          alpha: 1.0
        });
      }
    } else if (type === 'entanglement') {
      const count = 5;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        this.particles.push({
          x: Math.cos(angle) * 20,
          y: Math.sin(angle) * 20,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          size: 2,
          alpha: 1.0
        });
      }
    } else if (type === 'interference') {
      const count = Math.floor(10 * densityMult);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1 + Math.random() * 2;
        this.particles.push({
          x: 0,
          y: 0,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 1,
          alpha: 1.0
        });
      }
    } else if (type === 'fragment') {
      const count = Math.floor(15 * densityMult);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 3 + Math.random() * 6;
        this.particles.push({
          x: 0,
          y: 0,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2 + Math.random() * 5,
          alpha: 1.0,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.3
        });
      }
    } else if (type === 'transfer') {
      const count = Math.floor(10 * densityMult);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 4;
        this.particles.push({
          x: 0,
          y: 0,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2.5,
          alpha: 1.0
        });
      }
    } else if (type === 'excitation') {
      const count = Math.floor(5 * densityMult) || 1;
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          size: (i + 1) * 10,
          alpha: 1.0
        });
      }
    } else if (type === 'emission') {
      const count = Math.floor(12 * densityMult);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 5 + Math.random() * 8;
        this.particles.push({
          x: 0,
          y: 0,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 1.5,
          alpha: 1.0
        });
      }
    } else if (type === 'absorption') {
      const count = Math.floor(12 * densityMult);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = 40 + Math.random() * 40;
        this.particles.push({
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist,
          vx: -Math.cos(angle) * 3,
          vy: -Math.sin(angle) * 3,
          size: 2,
          alpha: 1.0
        });
      }
    } else if (type === 'tunneling') {
      const count = Math.floor(8 * densityMult);
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: (Math.random() - 0.5) * 40,
          y: (Math.random() - 0.5) * 40,
          vx: 0,
          vy: 0,
          size: 4,
          alpha: 1.0
        });
      }
    } else if (type === 'decoherence') {
      const count = Math.floor(20 * densityMult);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1 + Math.random() * 3;
        this.particles.push({
          x: (Math.random() - 0.5) * 10,
          y: (Math.random() - 0.5) * 10,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 1 + Math.random() * 2,
          alpha: 1.0,
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.5
        });
      }
    } else if (type === 'transition') {
      const count = Math.floor(30 * densityMult);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 6;
        this.particles.push({
          x: 0,
          y: 0,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2 + Math.random() * 4,
          alpha: 1.0
        });
      }
    } else if (type === 'shockwave') {
      const count = Math.floor(8 * densityMult);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 8 + Math.random() * 5;
        this.particles.push({
          x: 0,
          y: 0,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 1 + Math.random() * 2,
          alpha: 1.0
        });
      }
    }
  }

  update() {
    this.life -= 1 / this.maxLife;
    this.particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.alpha = this.life;
      if (p.rotation !== undefined && p.rotationSpeed !== undefined) {
        p.rotation += p.rotationSpeed;
      }
    });
    return this.life > 0;
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (!Number.isFinite(this.x) || !Number.isFinite(this.y)) return;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.globalCompositeOperation = 'lighter';

    if (this.type === 'sparks') {
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 2;
      this.particles.forEach(p => {
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 2.5, p.y - p.vy * 2.5);
        ctx.stroke();
        
        // Glow at the tip
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.8, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (this.type === 'explosion') {
      const radius = 80 * (1 - this.life);
      if (Number.isFinite(radius) && radius > 0) {
        const bgGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
        bgGrad.addColorStop(0, this.color);
        bgGrad.addColorStop(0.5, this.color + '88');
        bgGrad.addColorStop(1, 'transparent');
        ctx.globalAlpha = this.life * 0.5;
        ctx.fillStyle = bgGrad;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      this.particles.forEach(p => {
        ctx.globalAlpha = p.alpha * 0.9;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.4 + this.life), 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = p.alpha * 0.6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.25, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (this.type === 'burst') {
      // Flash
      if (this.life > 0.85) {
        ctx.globalAlpha = (this.life - 0.85) * 6.6;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 60, 0, Math.PI * 2);
        ctx.fill();
      }

      // Expanding Ring
      ctx.globalAlpha = this.life * 0.8;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 80 * (1 - this.life), 0, Math.PI * 2);
      ctx.stroke();

      this.particles.forEach(p => {
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        
        // Trail
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 4, p.y - p.vy * 4);
        ctx.stroke();
      });
    } else if (this.type === 'fragment') {
      this.particles.forEach(p => {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation || 0);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = this.color;
        // Draw a small polygon for fragments
        ctx.beginPath();
        ctx.moveTo(-p.size/2, -p.size/2);
        ctx.lineTo(p.size/2, -p.size/3);
        ctx.lineTo(p.size/3, p.size/2);
        ctx.lineTo(-p.size/3, p.size/3);
        ctx.closePath();
        ctx.fill();
        
        // Add a highlight
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = p.alpha * 0.4;
        ctx.fillRect(-p.size/4, -p.size/4, p.size/2, p.size/2);
        ctx.restore();
      });
    } else if (this.type === 'shockwave') {
      ctx.globalAlpha = this.life * 0.6;
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 6 * this.life;
      ctx.beginPath();
      ctx.arc(0, 0, 150 * (1 - this.life), 0, Math.PI * 2);
      ctx.stroke();
      
      // Secondary ring
      ctx.globalAlpha = this.life * 0.3;
      ctx.lineWidth = 2 * this.life;
      ctx.beginPath();
      ctx.arc(0, 0, 120 * (1 - this.life), 0, Math.PI * 2);
      ctx.stroke();

      // Debris in shockwave
      this.particles.forEach(p => {
        ctx.globalAlpha = p.alpha * 0.5;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (this.type === 'transfer') {
      ctx.globalAlpha = this.life * 0.6;
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 40 * (1 - this.life), 0, Math.PI * 2);
      ctx.stroke();

      this.particles.forEach(p => {
        ctx.globalAlpha = p.alpha * 0.8;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        
        // Connect to center
        ctx.strokeStyle = this.color;
        ctx.globalAlpha = p.alpha * 0.3;
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      });
    } else if (this.type === 'excitation') {
      ctx.strokeStyle = this.color;
      ctx.shadowBlur = 15 * this.life;
      ctx.shadowColor = this.color;
      this.particles.forEach((p, i) => {
        ctx.globalAlpha = this.life * (1 - i / 5);
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * (1 + (1 - this.life) * 4), 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.shadowBlur = 0;
    } else if (this.type === 'emission') {
      ctx.fillStyle = this.color;
      ctx.shadowBlur = 10 * this.life;
      ctx.shadowColor = this.color;
      this.particles.forEach(p => {
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 1.5, 0, Math.PI * 2);
        ctx.fill();
        
        // Glow trail
        ctx.strokeStyle = this.color;
        ctx.globalAlpha = p.alpha * 0.6;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 5, p.y - p.vy * 5);
        ctx.stroke();
      });
      ctx.shadowBlur = 0;
    } else if (this.type === 'entanglement') {
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 4]);
      const shimmer = Math.sin(Date.now() * 0.01) * 0.5 + 0.5;
      ctx.globalAlpha = this.life * shimmer;
      
      this.particles.forEach((p, i) => {
        const next = this.particles[(i + 1) % this.particles.length];
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(next.x, next.y);
        ctx.stroke();
        
        // Shimmering points
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.setLineDash([]);
    } else if (this.type === 'interference') {
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        ctx.globalAlpha = this.life * (0.5 - i * 0.1);
        ctx.beginPath();
        const r = 20 + i * 15 + (1 - this.life) * 100;
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
        
        // Interference fringes
        ctx.save();
        ctx.rotate(Date.now() * 0.001);
        for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * (r - 5), Math.sin(a) * (r - 5));
          ctx.lineTo(Math.cos(a) * (r + 5), Math.sin(a) * (r + 5));
          ctx.stroke();
        }
        ctx.restore();
      }
    } else if (this.type === 'absorption') {
      ctx.fillStyle = this.color;
      this.particles.forEach(p => {
        ctx.globalAlpha = p.alpha * (1 - this.life);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        
        // Spiral in
        const angle = Math.atan2(p.y, p.x);
        const dist = Math.sqrt(p.x * p.x + p.y * p.y);
        ctx.strokeStyle = this.color;
        ctx.globalAlpha = p.alpha * 0.2;
        ctx.beginPath();
        ctx.arc(0, 0, dist, angle, angle + 0.5);
        ctx.stroke();
      });
    } else if (this.type === 'tunneling') {
      ctx.fillStyle = '#00ffff';
      this.particles.forEach(p => {
        ctx.globalAlpha = p.alpha * Math.random();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        
        // Glitch lines
        if (Math.random() < 0.3) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.moveTo(p.x - 10, p.y);
          ctx.lineTo(p.x + 10, p.y);
          ctx.stroke();
        }
      });
    } else if (this.type === 'decoherence') {
      ctx.fillStyle = this.color;
      this.particles.forEach(p => {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation || 0);
        ctx.globalAlpha = p.alpha;
        ctx.fillRect(-p.size, -p.size, p.size * 2, p.size * 2);
        ctx.restore();
      });
      
      // Shatter effect
      ctx.strokeStyle = '#ffffff';
      ctx.globalAlpha = this.life * 0.3;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(angle) * 30, Math.sin(angle) * 30);
      }
      ctx.stroke();
    } else if (this.type === 'transition') {
      this.particles.forEach((p, i) => {
        const hue = (Date.now() * 0.1 + i * 10) % 360;
        ctx.fillStyle = `hsla(${hue}, 100%, 70%, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      
      // Rainbow ring
      const centerX = 0;
      const centerY = 0;
      const grad = ctx.createConicGradient(0, centerX, centerY);
      grad.addColorStop(0, 'red');
      grad.addColorStop(0.2, 'yellow');
      grad.addColorStop(0.4, 'green');
      grad.addColorStop(0.6, 'cyan');
      grad.addColorStop(0.8, 'blue');
      grad.addColorStop(1, 'red');
      ctx.strokeStyle = grad;
      ctx.globalAlpha = this.life * 0.5;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 50 * (1 - this.life), 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }
}

export class Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  type: ParticleType;
  mass: number;
  restitution: number;
  size: number;
  baseSize: number;
  color: string;
  energy: number;
  life: number;
  hue: number;

  // Advanced Properties
  heat: number;
  charge: number;
  density: number;
  stability: number;
  volatility: number;
  radiation: number;
  resonance: number;
  absorption: number;
  expansion: number;
  collapseTendency: number;
  fluidity: number;
  magneticAffinity: number;

  pulse: number;
  id: string;
  quantumState: QuantumState;

  constructor(width: number, height: number, type?: ParticleType) {
    this.id = Math.random().toString(36).substring(2, 11);
    this.x = Math.random() * width;
    this.y = Math.random() * height;
    this.vx = (Math.random() - 0.5) * 2;
    this.vy = (Math.random() - 0.5) * 2;
    this.type = type || this.getRandomType();
    this.energy = Math.random();
    this.life = 1.0;
    this.pulse = Math.random() * Math.PI * 2;
    
    // Default Advanced Properties
    this.heat = 0.5;
    this.charge = 0;
    this.density = 1;
    this.stability = 1;
    this.volatility = 0;
    this.radiation = 0;
    this.resonance = 0;
    this.absorption = 0;
    this.expansion = 0;
    this.collapseTendency = 0;
    this.fluidity = 0.5;
    this.magneticAffinity = 0;

    this.quantumState = {
      spin: Math.random() > 0.5 ? 1 : -1,
      phase: Math.random() * Math.PI * 2,
      coherence: 1.0,
      energyLevel: Math.floor(Math.random() * 3),
      entangledWith: null,
      probabilityCloud: Math.random(),
      isCollapsed: false
    };
    this.initTypeProps();
  }

  public getRandomType(): ParticleType {
    const r = Math.random();
    // Basic Elements (30%)
    if (r < 0.3) {
      const sub = Math.random();
      if (sub < 0.125) return 'fire';
      if (sub < 0.25) return 'water';
      if (sub < 0.375) return 'air';
      if (sub < 0.5) return 'earth';
      if (sub < 0.625) return 'ice';
      if (sub < 0.75) return 'lightning';
      if (sub < 0.875) return 'light';
      return 'darkness';
    }
    // Physics Energy (20%)
    if (r < 0.5) {
      const sub = Math.random();
      if (sub < 0.125) return 'heat';
      if (sub < 0.25) return 'electric';
      if (sub < 0.375) return 'magnetic';
      if (sub < 0.5) return 'plasma';
      if (sub < 0.625) return 'gravity';
      if (sub < 0.75) return 'shockwave';
      if (sub < 0.875) return 'sonic';
      return 'pressure';
    }
    // Atomic/Quantum (20%)
    if (r < 0.7) {
      const sub = Math.random();
      if (sub < 0.1) return 'proton';
      if (sub < 0.2) return 'neutron';
      if (sub < 0.3) return 'electron';
      if (sub < 0.4) return 'photon';
      if (sub < 0.5) return 'quark';
      if (sub < 0.6) return 'boson';
      if (sub < 0.7) return 'neutrino';
      if (sub < 0.8) return 'quantum-foam';
      if (sub < 0.9) return 'higgs-field';
      return 'quantum-matter';
    }
    // Special/Cosmic (20%)
    if (r < 0.9) {
      const sub = Math.random();
      if (sub < 0.1) return 'energy-crystal';
      if (sub < 0.2) return 'liquid-metal';
      if (sub < 0.3) return 'radiation-fog';
      if (sub < 0.4) return 'toxic-gas';
      if (sub < 0.5) return 'antimatter';
      if (sub < 0.6) return 'dark-matter';
      if (sub < 0.7) return 'solar';
      if (sub < 0.8) return 'nebula';
      if (sub < 0.9) return 'black-hole';
      return 'supernova';
    }
    // Bio/Aura (10%)
    const sub = Math.random();
    if (sub < 0.2) return 'bio-energy';
    if (sub < 0.4) return 'aura';
    if (sub < 0.6) return 'psychic';
    if (sub < 0.8) return 'regeneration';
    return 'energy-shield';
  }

  initTypeProps() {
    // Reset defaults
    this.heat = 0.5;
    this.charge = 0;
    this.density = 1;
    this.stability = 1;
    this.volatility = 0;
    this.radiation = 0;
    this.resonance = 0;
    this.absorption = 0;
    this.expansion = 0;
    this.collapseTendency = 0;
    this.fluidity = 0.5;
    this.magneticAffinity = 0;

    switch (this.type) {
      // --- Basic Elements ---
      case 'fire':
        this.mass = 0.3;
        this.restitution = 0.9;
        this.baseSize = 3;
        this.hue = 15;
        this.heat = 1.0;
        this.volatility = 0.8;
        this.expansion = 0.6;
        break;
      case 'water':
        this.mass = 1.2;
        this.restitution = 0.6;
        this.baseSize = 2.5;
        this.hue = 210;
        this.heat = 0.3;
        this.fluidity = 1.0;
        this.absorption = 0.4;
        break;
      case 'air':
        this.mass = 0.1;
        this.restitution = 0.95;
        this.baseSize = 4;
        this.hue = 190;
        this.fluidity = 0.9;
        this.expansion = 0.8;
        break;
      case 'earth':
        this.mass = 5;
        this.restitution = 0.2;
        this.baseSize = 3.5;
        this.hue = 35;
        this.density = 2.0;
        this.stability = 1.0;
        break;
      case 'ice':
        this.mass = 1.5;
        this.restitution = 0.3;
        this.baseSize = 3;
        this.hue = 180;
        this.heat = 0.0;
        this.stability = 0.9;
        break;
      case 'lightning':
        this.mass = 0.05;
        this.restitution = 1.0;
        this.baseSize = 1.5;
        this.hue = 60;
        this.charge = 1.0;
        this.volatility = 1.0;
        break;
      case 'light':
        this.mass = 0.01;
        this.baseSize = 2;
        this.hue = 55;
        this.radiation = 0.5;
        break;
      case 'darkness':
        this.mass = 2;
        this.baseSize = 4;
        this.hue = 270;
        this.absorption = 1.0;
        this.collapseTendency = 0.5;
        break;

      // --- Physics Energy ---
      case 'heat':
        this.mass = 0.1;
        this.hue = 0;
        this.heat = 1.5;
        this.expansion = 1.0;
        break;
      case 'electric':
        this.mass = 0.2;
        this.hue = 190;
        this.charge = 1.5;
        this.volatility = 0.7;
        break;
      case 'magnetic':
        this.mass = 1;
        this.hue = 240;
        this.magneticAffinity = 1.5;
        break;
      case 'plasma':
        this.mass = 0.4;
        this.hue = 40;
        this.heat = 2.0;
        this.charge = 0.8;
        this.volatility = 0.9;
        break;
      case 'gravity':
        this.mass = 10;
        this.hue = 280;
        this.density = 5.0;
        this.collapseTendency = 0.8;
        break;

      // --- Atomic ---
      case 'proton':
        this.mass = 1.0;
        this.hue = 0;
        this.charge = 1.0;
        this.stability = 1.0;
        break;
      case 'neutron':
        this.mass = 1.008;
        this.hue = 120;
        this.charge = 0;
        this.stability = 0.9;
        break;
      case 'electron':
        this.mass = 0.0005;
        this.hue = 220;
        this.charge = -1.0;
        break;

      // --- Quantum ---
      case 'quark':
        this.mass = 0.1;
        this.hue = Math.random() * 360;
        this.volatility = 0.5;
        this.resonance = 1.0;
        break;
      case 'dark-matter':
        this.mass = 50;
        this.hue = 260;
        this.density = 10;
        this.absorption = 0.8;
        break;
      case 'antimatter':
        this.mass = 1;
        this.hue = 330;
        this.volatility = 2.0;
        break;

      // --- Cosmic ---
      case 'black-hole':
        this.mass = 1000;
        this.hue = 270;
        this.density = 100;
        this.collapseTendency = 1.0;
        this.absorption = 1.0;
        break;
      case 'supernova':
        this.mass = 100;
        this.hue = 20;
        this.volatility = 1.5;
        this.expansion = 2.0;
        this.radiation = 1.0;
        break;

      // --- Bio/Aura ---
      case 'bio-energy':
        this.mass = 0.5;
        this.hue = 120;
        this.resonance = 0.8;
        break;
      case 'aura':
        this.mass = 0.2;
        this.hue = 300;
        this.expansion = 0.4;
        break;

      // Legacy Fallbacks
      case 'energy':
        this.mass = 0.5;
        this.hue = 60;
        break;
      case 'matter':
        this.mass = 2;
        this.hue = 200;
        break;
      default:
        this.mass = 1;
        this.hue = 200;
        break;
    }
    this.size = this.baseSize;
    this.updateColor();
  }

  updateColor() {
    const l = this.type === 'energy' || this.type === 'electric' || this.type === 'quark' ? 80 : 60;
    const s = this.type === 'neutral' ? 0 : (this.type === 'dark-matter' ? 30 : 100);
    const alpha = this.type === 'dark-matter' ? 0.2 + this.energy * 0.3 : 0.3 + this.energy * 0.7;
    this.color = `hsla(${this.hue}, ${s}%, ${l}%, ${alpha})`;
    // Size scales proportionally to energy level
    this.size = this.baseSize + this.energy * 8;
  }

  static handleReaction(p1: Particle, p2: Particle, collisionEffects: CollisionEffect[], config: any) {
    const type1 = p1.type;
    const type2 = p2.type;

    // --- Element Reactions ---
    
    // Fire + Water = Steam (Shockwave)
    if ((type1 === 'fire' && type2 === 'water') || (type1 === 'water' && type2 === 'fire')) {
      collisionEffects.push(new CollisionEffect((p1.x + p2.x)/2, (p1.y + p2.y)/2, 'shockwave', '#ffffff', config.highDefinition));
      p1.energy *= 0.5;
      p2.energy *= 0.5;
      if (Math.random() < 0.2) {
        p1.type = 'air';
        p1.initTypeProps();
      }
    }

    // Fire + Air = Firestorm (Expansion)
    if ((type1 === 'fire' && type2 === 'air') || (type1 === 'air' && type2 === 'fire')) {
      p1.energy = Math.min(1, p1.energy + 0.2);
      p2.energy = Math.min(1, p2.energy + 0.2);
      p1.expansion = 1.0;
    }

    // Water + Ice = Freezing
    if ((type1 === 'water' && type2 === 'ice') || (type1 === 'ice' && type2 === 'water')) {
      if (Math.random() < 0.3) {
        p1.type = 'ice';
        p1.initTypeProps();
      }
    }

    // Lightning + Water = Conductive Burst
    if ((type1 === 'lightning' && type2 === 'water') || (type1 === 'water' && type2 === 'lightning')) {
      collisionEffects.push(new CollisionEffect((p1.x + p2.x)/2, (p1.y + p2.y)/2, 'electric', '#00ffff', config.highDefinition));
      p1.energy = 1.0;
      p2.energy = 1.0;
    }

    // Matter + Antimatter = Annihilation
    if ((type1 === 'antimatter' || type2 === 'antimatter') && type1 !== type2) {
      collisionEffects.push(new CollisionEffect((p1.x + p2.x)/2, (p1.y + p2.y)/2, 'burst', '#ff0000', config.highDefinition));
      p1.energy = 0;
      p2.energy = 0;
      // They will respawn at center in next update
    }

    // Dark Matter + Anything = Absorption
    if (type1 === 'dark-matter' || type2 === 'dark-matter') {
      if (type1 === 'dark-matter' && type2 !== 'dark-matter') {
        p1.energy = Math.min(1, p1.energy + p2.energy * 0.1);
        p2.energy *= 0.8;
      } else if (type2 === 'dark-matter' && type1 !== 'dark-matter') {
        p2.energy = Math.min(1, p2.energy + p1.energy * 0.1);
        p1.energy *= 0.8;
      }
    }

    // Proton + Neutron = Fusion (Atomic Nucleus)
    if ((type1 === 'proton' && type2 === 'neutron') || (type1 === 'neutron' && type2 === 'proton')) {
      if (Math.random() < 0.1) {
        p1.type = 'atomic-nucleus';
        p1.initTypeProps();
        p2.energy = 0; // "Merged"
        collisionEffects.push(new CollisionEffect(p1.x, p1.y, 'interference', '#00ffcc', config.highDefinition));
      }
    }
  }

  update(width: number, height: number, forces: Force[], config: any, modes: SimulationMode[], collisionEffects?: CollisionEffect[], fps: number = 60) {
    // Adaptive Quality Scaling
    const isLowPerformance = fps < 45 || config.performanceMode;
    const speedMult = config.speedMult * (isLowPerformance ? 0.8 : 1.0);
    
    let friction = 0.98 - (this.mass * 0.0001); // Reduced mass impact on friction
    
    if (modes.includes('static')) friction = 0.85;
    if (modes.includes('vortex')) friction = 0.99;
    if (modes.includes('quantum')) friction = 0.995;

    this.vx *= friction;
    this.vy *= friction;

    // --- Type Specific Physics ---
    
    // Heat behavior (Fire, Heat, Plasma)
    if (this.heat > 0.8) {
      this.vy -= 0.05 * this.heat; // Heat rises
      this.vx += (Math.random() - 0.5) * 0.2 * this.heat; // Jitter
    }

    // Fluidity behavior (Water, Air, Liquid Metal)
    if (this.fluidity > 0.7) {
      // Tendency to flow and group
      this.vx += (Math.random() - 0.5) * 0.05;
    }

    // Density/Gravity behavior (Earth, Gravity, Black Hole)
    if (this.density > 2.0) {
      this.vx *= 0.95; // Heavier objects are harder to move
      this.vy *= 0.95;
    }

    // Expansion behavior (Air, Heat, Supernova)
    if (this.expansion > 0.5) {
      this.size = this.baseSize * (1 + this.expansion * this.energy);
    }

    // Volatility (Fire, Lightning, Antimatter)
    if (this.volatility > 0.5 && Math.random() < 0.01 * this.volatility) {
      this.vx += (Math.random() - 0.5) * 5;
      this.vy += (Math.random() - 0.5) * 5;
    }

    // Mode specific behaviors
    modes.forEach(mode => {
      switch (mode) {
        case 'chaos':
          if (Math.random() < 0.05) {
            this.vx += (Math.random() - 0.5) * 3;
            this.vy += (Math.random() - 0.5) * 3;
            this.energy = Math.min(1, this.energy + 0.2);
          }
          break;
        case 'aggregation':
          const dxCenter = width / 2 - this.x;
          const dyCenter = height / 2 - this.y;
          const distCenter = Math.sqrt(dxCenter * dxCenter + dyCenter * dyCenter);
          this.vx += (dxCenter / distCenter) * 0.1 * config.aggregationLevel;
          this.vy += (dyCenter / distCenter) * 0.1 * config.aggregationLevel;
          break;
        case 'explosion':
          const dxE = this.x - width / 2;
          const dyE = this.y - height / 2;
          const distE = Math.sqrt(dxE * dxE + dyE * dyE) || 1;
          this.vx += (dxE / distE) * 0.5 * config.explosionLevel;
          this.vy += (dyE / distE) * 0.5 * config.explosionLevel;
          break;
        case 'transformation':
          if (Math.random() < config.stateChangeRate * 0.1) {
            this.type = this.getRandomType();
            this.initTypeProps();
          }
          break;
        case 'vortex':
          const dxV = width / 2 - this.x;
          const dyV = height / 2 - this.y;
          const distV = Math.sqrt(dxV * dxV + dyV * dyV) || 1;
          this.vx += (dyV / distV) * 0.2 * config.vortexLevel;
          this.vy -= (dxV / distV) * 0.2 * config.vortexLevel;
          break;
        case 'neural-network':
          this.vx *= 0.95;
          this.vy *= 0.95;
          break;
        case 'black-hole':
          const dxBH = width / 2 - this.x;
          const dyBH = height / 2 - this.y;
          const distBH = Math.sqrt(dxBH * dxBH + dyBH * dyBH) || 1;
          const pullBH = Math.max(0.1, 1000 / (distBH + 100));
          this.vx += (dxBH / distBH) * pullBH;
          this.vy += (dyBH / distBH) * pullBH;
          break;
        case 'supernova':
          const dxSN = this.x - width / 2;
          const dySN = this.y - height / 2;
          const distSN = Math.sqrt(dxSN * dxSN + dySN * dySN) || 1;
          const pushSN = Math.max(0.1, 5000 / (distSN + 100));
          this.vx += (dxSN / distSN) * pushSN;
          this.vy += (dySN / distSN) * pushSN;
          this.energy = Math.min(1, this.energy + 0.05);
          break;
        case 'nebula':
          this.vx += Math.sin(this.y * 0.005 + Date.now() * 0.001) * 0.1;
          this.vy += Math.cos(this.x * 0.005 + Date.now() * 0.001) * 0.1;
          break;
        case 'galaxy':
          const dxG = width / 2 - this.x;
          const dyG = height / 2 - this.y;
          const distG = Math.sqrt(dxG * dxG + dyG * dyG) || 1;
          this.vx += (dyG / distG) * 0.5;
          this.vy -= (dxG / distG) * 0.5;
          this.vx += (dxG / distG) * 0.05;
          this.vy += (dyG / distG) * 0.05;
          break;
        case 'wormhole':
          const dxWH = width / 2 - this.x;
          const dyWH = height / 2 - this.y;
          const distWH = Math.sqrt(dxWH * dxWH + dyWH * dyWH) || 1;
          if (distWH < 50) {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.vx *= 0.5;
            this.vy *= 0.5;
          } else {
            this.vx += (dxWH / distWH) * 0.8;
            this.vy += (dyWH / distWH) * 0.8;
          }
          break;
        case 'pulsar':
          const dxP = width / 2 - this.x;
          const dyP = height / 2 - this.y;
          const distP = Math.sqrt(dxP * dxP + dyP * dyP) || 1;
          const pulse = Math.sin(Date.now() * 0.005) * 2;
          this.vx += (dxP / distP) * pulse;
          this.vy += (dyP / distP) * pulse;
          break;
        case 'dark-energy':
          const dxDE = this.x - width / 2;
          const dyDE = this.y - height / 2;
          const distDE = Math.sqrt(dxDE * dxDE + dyDE * dyDE) || 1;
          this.vx += (dxDE / distDE) * 0.2;
          this.vy += (dyDE / distDE) * 0.2;
          break;
      }
    });

    // Quantum Mode Behaviors
    if (modes.includes('quantum')) {
      // Phase evolution
      this.quantumState.phase += 0.05 * (this.quantumState.energyLevel + 1);
      
      // Coherence decay
      this.quantumState.coherence *= 0.9995;
      
      // Trigger decoherence effect if coherence falls below threshold
      if (this.quantumState.coherence < 0.2 && !this.quantumState.isCollapsed) {
        if (collisionEffects) {
          collisionEffects.push(new CollisionEffect(this.x, this.y, 'decoherence', this.color, config.highDefinition));
        }
        this.quantumState.isCollapsed = true;
        this.energy *= 0.8; // Energy loss during decoherence
      }
      
      // Probability cloud fluctuation
      if (!this.quantumState.isCollapsed) {
        this.quantumState.probabilityCloud = 0.5 + Math.sin(Date.now() * 0.001 + this.pulse) * 0.5;
        
        // Quantum Tunneling
        if (Math.random() < 0.001 * (1 - this.quantumState.coherence)) {
          this.x += (Math.random() - 0.5) * 200;
          this.y += (Math.random() - 0.5) * 200;
          if (collisionEffects) {
            collisionEffects.push(new CollisionEffect(this.x, this.y, 'transfer', '#00ffff', config.highDefinition));
          }
        }

        // Excitation / Emission
        if (this.energy > 0.92 && Math.random() < 0.02) {
          if (collisionEffects) {
            collisionEffects.push(new CollisionEffect(this.x, this.y, 'emission', this.color, config.highDefinition));
          }
          this.energy *= 0.6; // Lose energy on emission
        }
      }

      // Entanglement effects
      if (this.quantumState.entangledWith) {
        // If entangled, share some velocity or energy
        // (Logic handled in main loop for pairs)
      }
    }

    // Apply forces
    forces.forEach(f => {
      const dx = f.x - this.x;
      const dy = f.y - this.y;
      const distSq = dx * dx + dy * dy;
      const dist = Math.sqrt(distSq);
      
      const effectiveRadius = f.radius * config.forceRadiusMult;
      if (dist < effectiveRadius) {
        // Optimization: Skip heavy calculations for many particles if performance is low
        if (isLowPerformance && Math.random() < 0.3) return;

        let forceMult = 1.0;
        
        // Magnetic Affinity
        if (this.magneticAffinity > 0 && f.type === 'magnetic') {
          forceMult *= this.magneticAffinity * 2;
        }

        // Charge interaction
        if (this.charge !== 0 && f.type === 'electric') {
          forceMult *= Math.abs(this.charge) * 1.5;
        }

        // Dark matter resistance
        if (this.type === 'dark-matter') {
          const isGravityForce = f.type === 'universal' || f.type === 'cosmic' || f.type === 'attractor' || f.type === 'dark-matter' || f.type === 'gravity';
          forceMult = isGravityForce ? 2.5 : 0.05;
        }

        const forceMag = (1 - dist / effectiveRadius) * f.strength * config.forceStrengthMult * forceMult / (this.mass || 1);
        
        switch (f.type) {
          case 'attractor':
          case 'atomic':
          case 'gravity':
            this.vx += (dx / dist) * forceMag * 0.15;
            this.vy += (dy / dist) * forceMag * 0.15;
            break;
          case 'repulsor':
          case 'nuclear':
          case 'pressure':
            this.vx -= (dx / dist) * forceMag * 0.25;
            this.vy -= (dy / dist) * forceMag * 0.25;
            break;
          case 'vortex':
          case 'universal':
          case 'air':
            this.vx += (dy / dist) * forceMag * 0.2;
            this.vy -= (dx / dist) * forceMag * 0.2;
            break;
          case 'fire':
            this.heat = Math.min(2, this.heat + 0.05);
            this.vx += (dx / dist) * forceMag * 0.1;
            this.vy += (dy / dist) * forceMag * 0.1;
            break;
          case 'water':
            this.heat = Math.max(0, this.heat - 0.05);
            this.vx += (dx / dist) * forceMag * 0.05;
            this.vy += (dy / dist) * forceMag * 0.05;
            break;
          case 'lightning':
            this.charge = Math.min(2, this.charge + 0.1);
            this.vx += (Math.random() - 0.5) * forceMag;
            break;
          case 'shockwave':
            this.vx += (dx / dist) * forceMag * 2.0;
            this.vy += (dy / dist) * forceMag * 2.0;
            break;
          default:
            this.vx += (dx / dist) * forceMag * 0.1;
            this.vy += (dy / dist) * forceMag * 0.1;
            break;
        }
      }
    });

    if (config.enableCollisions) {
      this.energy *= 0.995;
      if (this.energy < 0.1) this.energy = 0.1;
    }

    this.pulse += 0.05 + this.energy * 0.1;

    // Respawn logic (Performance: only if truly out of bounds)
    const maxRadius = Math.max(width, height) * 1.5; 
    const dx = this.x - width/2;
    const dy = this.y - height/2;
    if (dx*dx + dy*dy > maxRadius*maxRadius) {
      this.x = width/2 + (Math.random() - 0.5) * 100;
      this.y = height/2 + (Math.random() - 0.5) * 100;
      this.vx = (Math.random() - 0.5) * 2;
      this.vy = (Math.random() - 0.5) * 2;
    }

    this.x += this.vx * speedMult;
    this.y += this.vy * speedMult;

    this.updateColor();
  }

  draw(ctx: CanvasRenderingContext2D, config: any, modes: SimulationMode[] = []) {
    if (!Number.isFinite(this.x) || !Number.isFinite(this.y)) return;
    const twinkle = Math.sin(this.pulse) * 0.3 + 0.7;
    const glowIntensity = config.glowLevel * this.energy * twinkle;
    
    // Excitation Glow
    if (this.energy > 0.85) {
      ctx.save();
      ctx.shadowBlur = 25 * this.energy;
      ctx.shadowColor = this.color;
      ctx.globalAlpha = Math.min(1, (this.energy - 0.85) * 4);
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size * 1.8, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.fill();
      ctx.restore();
    }

    // Only draw glow if energy is high enough to be visible
    if (glowIntensity > 0.1) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      
      const alpha = Math.min(0.5, glowIntensity * 0.2);
      
      // Outer soft glow
      const outerGlowRadius = this.size * (2.0 + glowIntensity * 3.0);
      if (Number.isFinite(this.x) && Number.isFinite(this.y) && Number.isFinite(this.size) && Number.isFinite(outerGlowRadius) && outerGlowRadius > 0) {
        const outerGradient = ctx.createRadialGradient(this.x, this.y, this.size, this.x, this.y, outerGlowRadius);
        outerGradient.addColorStop(0, `hsla(${this.hue}, 100%, 60%, ${alpha * 0.6})`);
        outerGradient.addColorStop(1, `hsla(${this.hue}, 100%, 40%, 0)`);
        ctx.fillStyle = outerGradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, outerGlowRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Inner intense glow for high energy
      if (glowIntensity > 1.2) {
        const innerGlowRadius = this.size * (1.2 + glowIntensity * 0.5);
        if (Number.isFinite(this.x) && Number.isFinite(this.y) && Number.isFinite(innerGlowRadius) && innerGlowRadius > 0) {
          const innerGradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, innerGlowRadius);
          innerGradient.addColorStop(0, `hsla(${this.hue}, 100%, 90%, ${alpha})`);
          innerGradient.addColorStop(0.5, `hsla(${this.hue}, 100%, 70%, ${alpha * 0.5})`);
          innerGradient.addColorStop(1, `hsla(${this.hue}, 100%, 50%, 0)`);
          ctx.fillStyle = innerGradient;
          ctx.beginPath();
          ctx.arc(this.x, this.y, innerGlowRadius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      
      // Type-specific effects
      if (this.energy > 0.4) {
        ctx.save();
        ctx.globalAlpha = alpha * 0.8;
        switch (this.type) {
          case 'fire':
          case 'heat':
            // Flickering flame effect
            for (let i = 0; i < 3; i++) {
              const r = this.size * (1.2 + Math.random() * 0.5);
              const ox = (Math.random() - 0.5) * this.size;
              const oy = -Math.random() * this.size * 2;
              ctx.fillStyle = `hsla(${this.hue + (Math.random() - 0.5) * 20}, 100%, 60%, ${alpha * 0.3})`;
              ctx.beginPath();
              ctx.arc(this.x + ox, this.y + oy, r, 0, Math.PI * 2);
              ctx.fill();
            }
            break;
          case 'water':
          case 'liquid-metal':
            // Bubbling/Fluid effect
            ctx.strokeStyle = `hsla(${this.hue}, 100%, 80%, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size * 1.3, 0, Math.PI * 2);
            ctx.stroke();
            break;
          case 'lightning':
          case 'electric':
            // Electric arcs
            ctx.strokeStyle = `hsla(${this.hue}, 100%, 90%, ${alpha * 1.5})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let i = 0; i < 3; i++) {
              const angle = Math.random() * Math.PI * 2;
              const len = this.size * (2 + Math.random() * 2);
              ctx.moveTo(this.x, this.y);
              ctx.lineTo(this.x + Math.cos(angle) * len, this.y + Math.sin(angle) * len);
            }
            ctx.stroke();
            break;
          case 'ice':
          case 'energy-crystal':
            // Crystalline edges
            ctx.strokeStyle = `hsla(${this.hue}, 100%, 90%, ${alpha})`;
            ctx.lineWidth = 1;
            for (let i = 0; i < 4; i++) {
              const angle = (i / 4) * Math.PI * 2 + this.pulse * 0.1;
              const r = this.size * 1.8;
              ctx.beginPath();
              ctx.moveTo(this.x, this.y);
              ctx.lineTo(this.x + Math.cos(angle) * r, this.y + Math.sin(angle) * r);
              ctx.stroke();
            }
            break;
          case 'bio-energy':
          case 'aura':
            // Soft pulsing aura
            const auraR = this.size * (1.5 + Math.sin(this.pulse) * 0.5);
            if (Number.isFinite(this.x) && Number.isFinite(this.y) && Number.isFinite(this.size) && Number.isFinite(auraR) && auraR > 0) {
              const auraGrad = ctx.createRadialGradient(this.x, this.y, this.size, this.x, this.y, auraR);
              auraGrad.addColorStop(0, `hsla(${this.hue}, 100%, 60%, ${alpha * 0.4})`);
              auraGrad.addColorStop(1, 'transparent');
              ctx.fillStyle = auraGrad;
              ctx.beginPath();
              ctx.arc(this.x, this.y, auraR, 0, Math.PI * 2);
              ctx.fill();
            }
            break;
          case 'dark-matter':
          case 'darkness':
          case 'black-hole':
            // Void effect
            ctx.globalCompositeOperation = 'destination-out';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size * 0.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = `hsla(${this.hue}, 100%, 40%, ${alpha * 0.5})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size * 1.1, 0, Math.PI * 2);
            ctx.stroke();
            break;
          case 'quark':
            // Jittery core
            ctx.fillStyle = `hsla(${Math.random() * 360}, 100%, 70%, ${alpha})`;
            ctx.beginPath();
            ctx.arc(this.x + (Math.random()-0.5)*4, this.y + (Math.random()-0.5)*4, this.size * 0.6, 0, Math.PI * 2);
            ctx.fill();
            break;
        }
        ctx.restore();
      }
      ctx.restore();
    }

    // Core particle
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    
    // Bright center for very high energy
    if (this.energy > 0.85) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
