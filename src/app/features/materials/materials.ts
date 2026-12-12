import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { topicOf } from '@content/course';
import { DOCUMENT_KIND_LABEL, EXERCISE_SHEETS, groupByWeek, sheetFile } from '@content/documents';
import { LINK_GROUPS, linkHost, STUDY_ADVICE } from '@content/links';
import { formatIsoDate } from '../../ui/format';

@Component({
  selector: 'app-materials',
  imports: [RouterLink],
  templateUrl: './materials.html',
})
export class Materials {
  protected readonly weeks = groupByWeek();
  protected readonly sheets = EXERCISE_SHEETS;
  protected readonly kindLabel = DOCUMENT_KIND_LABEL;
  protected readonly sheetFile = sheetFile;
  protected readonly format = formatIsoDate;
  protected readonly topicOf = topicOf;
  protected readonly linkGroups = LINK_GROUPS;
  protected readonly advice = STUDY_ADVICE;
  protected readonly host = linkHost;
}
