/**
 * Groups students balancing gender and ability scores.
 * Uses a snake-like distribution for sorted subsets of each gender.
 * 
 * @param {Array} students Array of student objects { id, name, gender, ability }
 * @param {number} groupCount Number of groups to create
 * @returns {Array} Array of groups, where each group has { id: number, name: string, members: Array }
 */
export function generateGroups(students, groupCount) {
  if (!students || students.length === 0 || groupCount <= 0) {
    return [];
  }

  // Initialize groups
  const groups = Array.from({ length: groupCount }, (_, i) => ({
    id: i + 1,
    name: `${i + 1}모둠`,
    members: []
  }));

  // Separate boys and girls
  const boys = students.filter(s => s.gender === 'M');
  const girls = students.filter(s => s.gender === 'F');

  // Shuffle within the same ability scores to introduce randomness while maintaining balance
  const shuffleAndSort = (list) => {
    // Group by ability
    const byAbility = {};
    list.forEach(s => {
      if (!byAbility[s.ability]) byAbility[s.ability] = [];
      byAbility[s.ability].push(s);
    });

    // Shuffle each ability group
    Object.keys(byAbility).forEach(ability => {
      byAbility[ability].sort(() => Math.random() - 0.5);
    });

    // Reconstruct sorted list (descending order of ability)
    return list.slice().sort((a, b) => {
      if (b.ability !== a.ability) {
        return b.ability - a.ability; // Descending
      }
      return 0;
    });
  };

  const sortedBoys = shuffleAndSort(boys);
  const sortedGirls = shuffleAndSort(girls);

  // Distribute boys using snake pattern
  let groupIndex = 0;
  let ascending = true;
  for (let i = 0; i < sortedBoys.length; i++) {
    groups[groupIndex].members.push(sortedBoys[i]);
    
    // Move to next group index
    if (ascending) {
      if (groupIndex === groupCount - 1) {
        ascending = false;
      } else {
        groupIndex++;
      }
    } else {
      if (groupIndex === 0) {
        ascending = true;
      } else {
        groupIndex--;
      }
    }
  }

  // Distribute girls using snake pattern, starting from where we left off or in reverse to balance counts
  // To avoid bias, we start from the opposite direction of boys' start if groupIndex was reset
  ascending = !ascending;
  for (let i = 0; i < sortedGirls.length; i++) {
    groups[groupIndex].members.push(sortedGirls[i]);
    
    if (ascending) {
      if (groupIndex === groupCount - 1) {
        ascending = false;
      } else {
        groupIndex++;
      }
    } else {
      if (groupIndex === 0) {
        ascending = true;
      } else {
        groupIndex--;
      }
    }
  }

  return groups;
}
