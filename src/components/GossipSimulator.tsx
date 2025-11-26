"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Play, Pause, RotateCcw } from "lucide-react";

interface Node {
  id: number;
  x: number;
  y: number;
  infected: boolean;
  justInfected: boolean;
}

export default function GossipSimulator() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [nodeCount, setNodeCount] = useState(20);
  const [gossipRate, setGossipRate] = useState(0.3);
  const [round, setRound] = useState(0);
  const [infectedCount, setInfectedCount] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Initialize nodes in circular layout
  const initializeNodes = () => {
    const centerX = 300;
    const centerY = 300;
    const radius = 220;

    const newNodes: Node[] = Array.from({ length: nodeCount }, (_, i) => {
      const angle = (i / nodeCount) * 2 * Math.PI;
      return {
        id: i,
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle),
        infected: i === 0, // First node starts infected
        justInfected: false,
      };
    });

    setNodes(newNodes);
    setRound(0);
    setInfectedCount(1);
  };

  // Intentionally initialize nodes when `nodeCount` changes.
  // This causes a controlled re-initialization and is expected here.
  // eslint-disable-next-line react-hooks/exhaustive-deps, react-hooks/set-state-in-effect
  useEffect(() => {
    initializeNodes();
  }, [nodeCount]);

  // Gossip protocol simulation
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setNodes((prevNodes) => {
        const newNodes = prevNodes.map((node) => ({
          ...node,
          justInfected: false,
        }));

        // Each infected node gossips with random neighbors
        newNodes.forEach((node) => {
          if (!node.infected) return;

          newNodes.forEach((targetNode) => {
            if (targetNode.id === node.id || targetNode.infected) return;

            // Gossip with probability
            if (Math.random() < gossipRate) {
              targetNode.infected = true;
              targetNode.justInfected = true;
            }
          });
        });

        const infected = newNodes.filter((n) => n.infected).length;
        setInfectedCount(infected);

        // Stop if all nodes are infected
        if (infected === nodeCount) {
          setIsRunning(false);
        }

        return newNodes;
      });

      setRound((r) => r + 1);
    }, 500);

    return () => clearInterval(interval);
  }, [isRunning, nodeCount, gossipRate]);

  // Draw canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw connections
    ctx.strokeStyle = "hsl(220, 26%, 20%)";
    ctx.lineWidth = 1;

    nodes.forEach((node, i) => {
      nodes.forEach((otherNode, j) => {
        if (i < j) {
          ctx.beginPath();
          ctx.moveTo(node.x, node.y);
          ctx.lineTo(otherNode.x, otherNode.y);
          ctx.stroke();
        }
      });
    });

    // Draw nodes
    nodes.forEach((node) => {
      ctx.beginPath();
      ctx.arc(node.x, node.y, 12, 0, 2 * Math.PI);

      if (node.infected) {
        if (node.justInfected) {
          ctx.fillStyle = "hsl(174, 72%, 56%)";
          ctx.shadowColor = "hsl(174, 72%, 56%)";
          ctx.shadowBlur = 20;
        } else {
          ctx.fillStyle = "hsl(142, 76%, 36%)";
          ctx.shadowColor = "hsl(142, 76%, 36%)";
          ctx.shadowBlur = 10;
        }
      } else {
        ctx.fillStyle = "hsl(220, 26%, 30%)";
        ctx.shadowBlur = 0;
      }

      ctx.fill();

      // Draw node border
      ctx.strokeStyle = node.infected
        ? "hsl(174, 72%, 56%)"
        : "hsl(220, 26%, 40%)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Reset shadow
      ctx.shadowBlur = 0;
    });
  }, [nodes]);

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-foreground tracking-tight">
            Gossip Protocol Simulator
          </h1>
          <p className="text-muted-foreground text-lg">
            Watch how information spreads through a distributed network
          </p>
        </div>

        <div className="grid md:grid-cols-[1fr,400px] gap-6">
          {/* Canvas */}
          <Card className="p-6 bg-card border-border">
            <canvas
              ref={canvasRef}
              width={600}
              height={600}
              className="w-full border border-border rounded-lg bg-background"
            />
          </Card>

          {/* Controls */}
          <div className="space-y-6">
            <Card className="p-6 bg-card border-border">
              <h2 className="text-xl font-semibold text-foreground mb-4">
                Controls
              </h2>

              <div className="space-y-4">
                <div className="flex gap-2">
                  <Button
                    onClick={() => setIsRunning(!isRunning)}
                    disabled={infectedCount === nodeCount}
                    className="flex-1"
                    variant={isRunning ? "secondary" : "default"}
                  >
                    {isRunning ? (
                      <>
                        <Pause className="mr-2 h-4 w-4" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="mr-2 h-4 w-4" />
                        Start
                      </>
                    )}
                  </Button>

                  <Button onClick={initializeNodes} variant="outline">
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">
                    Number of Nodes: {nodeCount}
                  </label>
                  <Slider
                    value={[nodeCount]}
                    onValueChange={(v) => {
                      setNodeCount(v[0]);
                      setIsRunning(false);
                    }}
                    min={5}
                    max={30}
                    step={1}
                    disabled={isRunning}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">
                    Gossip Rate: {(gossipRate * 100).toFixed(0)}%
                  </label>
                  <Slider
                    value={[gossipRate * 100]}
                    onValueChange={(v) => setGossipRate(v[0] / 100)}
                    min={10}
                    max={100}
                    step={5}
                  />
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-card border-border">
              <h2 className="text-xl font-semibold text-foreground mb-4">
                Statistics
              </h2>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Round</span>
                  <span className="text-2xl font-bold text-primary font-mono">
                    {round}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Infected Nodes</span>
                  <span className="text-2xl font-bold text-accent font-mono">
                    {infectedCount} / {nodeCount}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Coverage</span>
                  <span className="text-2xl font-bold text-foreground font-mono">
                    {((infectedCount / nodeCount) * 100).toFixed(1)}%
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-secondary rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-primary h-full transition-all duration-300 ease-out"
                    style={{ width: `${(infectedCount / nodeCount) * 100}%` }}
                  />
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-card border-border">
              <h3 className="text-lg font-semibold text-foreground mb-2">
                How it works
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                In each round, infected nodes (green) randomly share their
                information with other nodes based on the gossip rate. Newly
                infected nodes pulse with cyan color. The protocol ensures
                eventual consistency across the network without central
                coordination.
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
