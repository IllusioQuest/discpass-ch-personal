import { Component, input } from '@angular/core';
import type { Block } from '@kernel/tasks';
import { HasseDiagram } from '../hasse-diagram/hasse-diagram';
import { MathTex } from '../math/math';
import { RichText } from '../rich-text/rich-text';

/** Renders the content blocks of a generated task (prompt or worked solution). */
@Component({
  imports: [HasseDiagram, MathTex, RichText],
  selector: 'app-task-blocks',
  host: { class: 'flex flex-col gap-3' },
  styles: ``,
  templateUrl: './task-blocks.html',
})
export class TaskBlocks {
  readonly blocks = input.required<readonly Block[]>();
}
