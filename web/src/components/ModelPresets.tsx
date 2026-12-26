import { useState } from 'react';
import { isSameChain, presetsFrom, RECOMMENDED_PRESET } from '@/lib/modelPresets';
import { readOwnChain, rememberOwnChain } from '@/lib/ownModelChain';
import { ChoiceCards } from './ChoiceCards';

const OWN = 'own';

interface ModelPresetsProps {
  models: string[];
  // Everything the service lists.
  offered: string[];
  onChange: (models: string[]) => void;
}

/** Ready-made model lists for someone who doesn't know the models. The person's own list is always one of the choices: trying a preset never loses it, and no card appears above the rows while they are being edited. */
export function ModelPresets({ models, offered, onChange }: ModelPresetsProps) {
  // Chosen before anything was changed, when the list still matches a preset.
  const [makingOwn, setMakingOwn] = useState(false);
  const [remembered, setRemembered] = useState(readOwnChain);
  const presets = presetsFrom(offered);
  if (presets.length === 0) return null;

  const isPreset = (list: string[]) => presets.some((preset) => isSameChain(preset.models, list));
  const current = presets.find((preset) => isSameChain(preset.models, models));
  const isOwn = makingOwn || (current === undefined && models.length > 0);
  const choices = [...presets, { id: OWN, title: 'Your own', description: 'Pick the models and their order yourself.' }];

  function choose(id: string): void {
    if (id === OWN) {
      setMakingOwn(true);
      if (remembered.length > 0 && !isPreset(remembered)) onChange(remembered);
      return;
    }
    const preset = presets.find((other) => other.id === id);
    if (!preset) return;
    if (models.length > 0 && !isPreset(models)) {
      setRemembered(models);
      rememberOwnChain(models);
    }
    setMakingOwn(false);
    if (preset !== current) onChange(preset.models);
  }

  return <ChoiceCards label="Ready-made lists" value={isOwn ? OWN : (current?.id ?? '')} choices={choices} recommended={RECOMMENDED_PRESET} onValueChange={choose} />;
}
