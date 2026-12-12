import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ISSUES_URL, REPO_URL } from '@content/site';

@Component({
  selector: 'app-about',
  imports: [RouterLink],
  templateUrl: './about.html',
})
export class About {
  protected readonly repoUrl = REPO_URL;
  protected readonly issuesUrl = ISSUES_URL;
}
