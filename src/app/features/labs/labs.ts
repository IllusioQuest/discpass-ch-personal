import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { sectionLabel, topicOf } from '@content/course';
import { LABS } from '@content/labs';
import { ChapterChip } from '../../ui/chapter-chip/chapter-chip';
import { CountabilityLab } from './countability-lab/countability-lab';
import { FieldsLab } from './fields-lab/fields-lab';
import { GroupsLab } from './groups-lab/groups-lab';
import { LogicLab } from './logic-lab/logic-lab';
import { NumberTheoryLab } from './number-theory-lab/number-theory-lab';
import { PredicateLab } from './predicate-lab/predicate-lab';
import { RelationsLab } from './relations-lab/relations-lab';
import { SetsLab } from './sets-lab/sets-lab';

@Component({
  selector: 'app-labs',
  imports: [
    RouterLink,
    ChapterChip,
    SetsLab,
    RelationsLab,
    CountabilityLab,
    NumberTheoryLab,
    GroupsLab,
    FieldsLab,
    LogicLab,
    PredicateLab,
  ],
  templateUrl: './labs.html',
})
export class Labs {
  readonly id = input<string>();
  protected readonly labs = LABS;
  protected readonly lab = computed(() => LABS.find((l) => l.id === this.id()));
  protected readonly sectionLabel = sectionLabel;
  protected readonly topicOf = topicOf;
}
