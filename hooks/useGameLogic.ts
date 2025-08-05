
import { useState, useEffect, useRef, useCallback } from 'react';
import { GameState, Castle, Alliance, AllianceState, CastleRole, GameAction } from '../types';
import {
  CASTLE_POSITIONS,
  GAME_DURATION_SECONDS,
  LEADER_HEALTH,
  CASTLE_HEALTH,
  LEADER_ATTACK,
  CASTLE_ATTACK,
  LEADER_RESPAWN_SECONDS,
  AI_DECISION_INTERVAL,
  GAME_TICK_INTERVAL,
  CENTRAL_TOWER_POS,
  CENTRAL_TOWER_SIZE,
} from '../constants';

const decideActionForCastle = (
    castle: Castle, 
    allCastles: Castle[], 
    allianceStates: Record<Alliance, AllianceState>
): { action: GameAction, targetId: string | null } => {
    
    const aliveEnemyCastles = (alliance: Alliance): Castle[] => {
        return allCastles.filter(c => c.isAlive && c.alliance !== alliance);
    }
    const canAttackCenter = allianceStates[castle.alliance].canAttackCenter;
    let newAction: GameAction = GameAction.IDLE;
    let newTargetId: string | null = null;
    const rand = Math.random();

    // --- LEADER AI (More Aggressive) ---
    if (castle.isLeader) {
        const isUnderAttack = castle.health < castle.maxHealth;
        
        if (isUnderAttack) { // Retaliation / Defensive stance
            if (rand < 0.7) {         // 70% chance to attack a castle (retaliate)
                newAction = GameAction.ATTACKING_CASTLE;
            } else if (rand < 0.9) {  // 20% chance to defend itself
                newAction = GameAction.DEFENDING;
            } else if (canAttackCenter) { // 10% to attack center
                newAction = GameAction.ATTACKING_CENTER;
            } else {
                newAction = GameAction.DEFENDING; // Fallback
            }
        } else { // Healthy / Aggressive stance
            if (rand < 0.8) {         // 80% chance to attack a castle
                newAction = GameAction.ATTACKING_CASTLE;
            } else if (rand < 0.95 && canAttackCenter) { // 15% to attack center
                newAction = GameAction.ATTACKING_CENTER;
            } else {                  // 5% to defend
                newAction = GameAction.DEFENDING;
            }
        }

        if (newAction === GameAction.ATTACKING_CASTLE) {
            const enemyLeaders = aliveEnemyCastles(castle.alliance).filter(c => c.isLeader);
            const otherEnemies = aliveEnemyCastles(castle.alliance).filter(c => !c.isLeader);
            let potentialTargets = enemyLeaders.length > 0 ? enemyLeaders : otherEnemies;

            if (potentialTargets.length > 0) {
                newTargetId = potentialTargets[Math.floor(Math.random() * potentialTargets.length)].id;
            } else {
                newAction = canAttackCenter ? GameAction.ATTACKING_CENTER : GameAction.DEFENDING;
            }
        }
    } 
    // --- NON-LEADER AI ---
    else {
        const leader = allCastles.find(c => c.isLeader && c.alliance === castle.alliance);
        const isLeaderUnderAttack = leader ? leader.health < leader.maxHealth : false;

        if (isLeaderUnderAttack) {
            if (rand < 0.5) { // 50%
                newAction = GameAction.DEFENDING_LEADER;
            } else if (rand < 0.8 && canAttackCenter) { // 30%
                newAction = GameAction.ATTACKING_CENTER;
            } else { // 20%
                newAction = GameAction.ATTACKING_CASTLE;
            }
        } else {
            if (rand < 0.5 && canAttackCenter) { // 50%
                newAction = GameAction.ATTACKING_CENTER;
            } else if (rand < 0.8) { // 30%
                newAction = GameAction.ATTACKING_CASTLE;
            } else { // 20%
                newAction = GameAction.DEFENDING;
            }
        }

        if (newAction === GameAction.ATTACKING_CASTLE) {
            const potentialTargets = aliveEnemyCastles(castle.alliance);
            if (potentialTargets.length > 0) {
                newTargetId = potentialTargets[Math.floor(Math.random() * potentialTargets.length)].id;
            } else {
                newAction = GameAction.DEFENDING;
            }
        }
    }

    if (newAction === GameAction.ATTACKING_CENTER && !canAttackCenter) {
        newAction = GameAction.ATTACKING_CASTLE; // If can't attack center, attack a castle instead
        const potentialTargets = aliveEnemyCastles(castle.alliance);
        if (potentialTargets.length > 0) {
            newTargetId = potentialTargets[Math.floor(Math.random() * potentialTargets.length)].id;
        } else {
           newAction = GameAction.DEFENDING; // Last resort
        }
    }
    
    return { action: newAction, targetId: newTargetId };
};

const initializeGameState = (): GameState => {
  const castles: Castle[] = (Object.keys(CASTLE_POSITIONS) as Alliance[]).flatMap(alliance => {
    const positions = CASTLE_POSITIONS[alliance];
    return positions.map((pos, index) => {
      let role = CastleRole.RESERVE;
      const isLeader = index === 12; // Center of the 5x5 grid

      if (isLeader) {
        role = CastleRole.LEADER;
      } else {
        if (alliance === Alliance.DK && index >= 20) role = CastleRole.FRONT_LINE;
        if (alliance === Alliance.FFS && index % 5 === 4) role = CastleRole.FRONT_LINE;
        if (alliance === Alliance.VEX && index < 5) role = CastleRole.FRONT_LINE;
        if (alliance === Alliance.SUN && index % 5 === 0) role = CastleRole.FRONT_LINE;
      }

      return {
        id: `${alliance}-${index + 1}`,
        alliance: alliance,
        position: pos,
        role: role,
        isLeader: isLeader,
        health: isLeader ? LEADER_HEALTH : CASTLE_HEALTH,
        maxHealth: isLeader ? LEADER_HEALTH : CASTLE_HEALTH,
        attack: isLeader ? LEADER_ATTACK : CASTLE_ATTACK,
        isAlive: true,
        action: GameAction.IDLE,
        targetId: null,
        decisionCooldown: (index % 5) * 1.5 + Math.random(), // Stagger initial decisions
        lastActionTime: 0,
      };
    });
  });

  const allianceStates: Record<Alliance, AllianceState> = {
    [Alliance.FFS]: { centerControlTime: 0, leaderIsAlive: true, leaderRespawnTime: 0, canAttackCenter: true },
    [Alliance.DK]: { centerControlTime: 0, leaderIsAlive: true, leaderRespawnTime: 0, canAttackCenter: true },
    [Alliance.SUN]: { centerControlTime: 0, leaderIsAlive: true, leaderRespawnTime: 0, canAttackCenter: true },
    [Alliance.VEX]: { centerControlTime: 0, leaderIsAlive: true, leaderRespawnTime: 0, canAttackCenter: true },
  };

  return {
    gameTime: GAME_DURATION_SECONDS,
    isPaused: true,
    castles,
    allianceStates,
    centerController: null,
    winner: null,
    log: ['Game Started! Control the center to win.'],
  };
};

export const useGameLogic = () => {
  const [gameState, setGameState] = useState<GameState>(initializeGameState);
  const gameTickIntervalRef = useRef<number | null>(null);
  const aiDecisionIntervalRef = useRef<number | null>(null);

  const runUnitDecisions = useCallback(() => {
    setGameState(prev => {
        if (prev.isPaused || prev.winner) return prev;
        
        const timeStep = AI_DECISION_INTERVAL / 1000;

        const updatedCastles = prev.castles.map(castle => {
            if (!castle.isAlive) {
                return castle;
            }

            const newCooldown = castle.decisionCooldown - timeStep;

            if (newCooldown <= 0) {
                // Time for a new decision
                const decision = decideActionForCastle(castle, prev.castles, prev.allianceStates);
                
                // Stick with the decision for 2 to 4 decision cycles
                const resetCooldown = (AI_DECISION_INTERVAL / 1000) * (2 + Math.random() * 2);

                return {
                    ...castle,
                    action: decision.action,
                    targetId: decision.targetId,
                    decisionCooldown: resetCooldown,
                    lastActionTime: Date.now(), // Set timestamp for unique animation
                };
            } else {
                // Not time to decide yet, just update cooldown
                return { ...castle, decisionCooldown: newCooldown };
            }
        });

        // Determine center controller more frequently for "live" UI feel
        const centerPos = { x: CENTRAL_TOWER_POS.x + CENTRAL_TOWER_SIZE.width / 2, y: CENTRAL_TOWER_POS.y + CENTRAL_TOWER_SIZE.height / 2 };
        let closestAlliance: Alliance | null = null;
        let minDistance = Infinity;

        updatedCastles.forEach((c: Castle) => {
            if (c.isAlive && prev.allianceStates[c.alliance].canAttackCenter && c.action === GameAction.ATTACKING_CENTER) {
                const distance = Math.hypot(c.position.x - centerPos.x, c.position.y - centerPos.y);
                if (distance < minDistance) {
                    minDistance = distance;
                    closestAlliance = c.alliance;
                }
            }
        });
        
        const controlThreshold = 40;
        const newCenterController = minDistance < controlThreshold ? closestAlliance : null;

        return { ...prev, castles: updatedCastles, centerController: newCenterController };
    });
  }, []);

  const runGameTick = useCallback(() => {
    setGameState(prev => {
      if (prev.isPaused || prev.winner) return prev;
      
      let newCastles = JSON.parse(JSON.stringify(prev.castles));
      let newAllianceStates = JSON.parse(JSON.stringify(prev.allianceStates));
      let newGameTime = prev.gameTime;
      let newWinner = prev.winner;
      const newLog: string[] = [];

      // 1. Decrement timers
      newGameTime = Math.max(0, prev.gameTime - (GAME_TICK_INTERVAL / 1000));

      Object.values(Alliance).forEach(alliance => {
         const leader = newCastles.find((c: Castle) => c.alliance === alliance && c.isLeader);
         if (!newAllianceStates[alliance].leaderIsAlive && leader) {
             newAllianceStates[alliance].leaderRespawnTime -= (GAME_TICK_INTERVAL / 1000);
             if (newAllianceStates[alliance].leaderRespawnTime <= 0) {
                 newAllianceStates[alliance].leaderIsAlive = true;
                 newAllianceStates[alliance].canAttackCenter = true;
                 const leaderIndex = newCastles.findIndex((c: Castle) => c.id === leader.id);
                 if (leaderIndex !== -1) {
                    newCastles[leaderIndex].isAlive = true;
                    newCastles[leaderIndex].health = newCastles[leaderIndex].maxHealth;
                    newLog.push(`Leader of ${alliance} has respawned!`);
                 }
             }
         }
      });
      
      // 2. Execute attacks
      const attackers = newCastles.filter((c: Castle) => c.isAlive && c.action === GameAction.ATTACKING_CASTLE && c.targetId);

      attackers.forEach((attacker: Castle) => {
          if (!attacker.targetId) return;

          const originalTarget = newCastles.find((c: Castle) => c.id === attacker.targetId);
          let finalTarget = originalTarget;
          let redirectLog = '';

          if (originalTarget && originalTarget.isAlive && originalTarget.isLeader) {
              const defenders = newCastles.filter((c: Castle) => 
                  c.isAlive &&
                  c.alliance === originalTarget.alliance &&
                  c.action === GameAction.DEFENDING_LEADER
              );
              if (defenders.length > 0) {
                  const interceptor = defenders[Math.floor(Math.random() * defenders.length)];
                  finalTarget = newCastles.find((c: Castle) => c.id === interceptor.id);
                  redirectLog = ` but ${interceptor.id} intercepts!`;
              }
          }

          if (finalTarget && finalTarget.isAlive) {
              const finalTargetIndex = newCastles.findIndex((c: Castle) => c.id === finalTarget!.id);
              if (finalTargetIndex === -1) return;

              let damage = attacker.attack;
              let defenseLog = '';
              
              if (finalTarget.action === GameAction.DEFENDING) {
                  const defensePower = 1; // Defending reduces damage by 1
                  damage = Math.max(0, damage - defensePower);
                  if (damage < attacker.attack) {
                    defenseLog = ' (defended)';
                  }
              }
              
              const mutableTarget = newCastles[finalTargetIndex];
              mutableTarget.health = Math.max(0, mutableTarget.health - damage);
              newLog.push(`${attacker.id} attacked ${attacker.targetId}${redirectLog} for ${damage} damage${defenseLog}.`);
              
              if (mutableTarget.health === 0) {
                  mutableTarget.isAlive = false;
                  newLog.push(`${mutableTarget.id} was defeated!`);
                  if(mutableTarget.isLeader) {
                      newAllianceStates[mutableTarget.alliance].leaderIsAlive = false;
                      newAllianceStates[mutableTarget.alliance].canAttackCenter = false;
                      newAllianceStates[mutableTarget.alliance].leaderRespawnTime = LEADER_RESPAWN_SECONDS;
                      newLog.push(`Leader of ${mutableTarget.alliance} has fallen! They cannot attack the center.`);
                  }
              }
          }
      });
      
      // 3. Update center control time
      // Controller is determined in runUnitDecisions, here we just accumulate the score
      if(prev.centerController) {
          newAllianceStates[prev.centerController].centerControlTime += (GAME_TICK_INTERVAL / 1000);
      }
      
      // 4. Check for winner
      if (newGameTime === 0 && !prev.winner) {
          let maxTime = -1;
          for (const alliance in newAllianceStates) {
              if (newAllianceStates[alliance as Alliance].centerControlTime > maxTime) {
                  maxTime = newAllianceStates[alliance as Alliance].centerControlTime;
                  newWinner = alliance as Alliance;
              }
          }
          if(newWinner) {
            newLog.push(`The war is over! ${newWinner} Wins!`);
          }
      }

      return {
        ...prev,
        gameTime: newGameTime,
        castles: newCastles,
        allianceStates: newAllianceStates,
        winner: newWinner,
        log: [...prev.log, ...newLog].slice(-100), // Keep log size manageable
      };
    });
  }, []);

  useEffect(() => {
    if (!gameState.isPaused && !gameState.winner) {
      gameTickIntervalRef.current = window.setInterval(runGameTick, GAME_TICK_INTERVAL);
      aiDecisionIntervalRef.current = window.setInterval(runUnitDecisions, AI_DECISION_INTERVAL);
    } else {
      if (gameTickIntervalRef.current) clearInterval(gameTickIntervalRef.current);
      if (aiDecisionIntervalRef.current) clearInterval(aiDecisionIntervalRef.current);
    }
    return () => {
      if (gameTickIntervalRef.current) clearInterval(gameTickIntervalRef.current);
      if (aiDecisionIntervalRef.current) clearInterval(aiDecisionIntervalRef.current);
    };
  }, [gameState.isPaused, gameState.winner, runGameTick, runUnitDecisions]);

  const pauseToggle = () => {
    setGameState(prev => ({ ...prev, isPaused: !prev.isPaused, log: !prev.isPaused ? [...prev.log, 'Game Paused.'] : [...prev.log, 'Game Resumed.'] }));
  };
  
  const restartGame = () => {
    if (gameTickIntervalRef.current) clearInterval(gameTickIntervalRef.current);
    if (aiDecisionIntervalRef.current) clearInterval(aiDecisionIntervalRef.current);
    setGameState(initializeGameState());
  };

  return { gameState, pauseToggle, restartGame };
};