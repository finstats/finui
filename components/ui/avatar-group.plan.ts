// FinUI: avatar-group, the rules that are not drawing: how many faces a group shows in `max` places: all of them when
// they fit, else one place fewer and a "+N" in the last. Pure; tested in FinUI's repository.

export function fit<Person>(people: Person[], max: number): { shown: Person[]; more: number } {
  if (people.length <= max) return { shown: [...people], more: 0 };
  return { shown: people.slice(0, max - 1), more: people.length - (max - 1) };
}
