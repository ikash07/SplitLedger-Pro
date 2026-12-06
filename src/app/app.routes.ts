import { Routes } from '@angular/router';
import { AnalyticsPageComponent } from './pages/analytics/analytics-page.component';
import { DashboardPageComponent } from './pages/dashboard/dashboard-page.component';
import { ExpensesPageComponent } from './pages/expenses/expenses-page.component';
import { GroupDetailPageComponent } from './pages/group-detail/group-detail-page.component';
import { GroupsPageComponent } from './pages/groups/groups-page.component';
import { SettlementsPageComponent } from './pages/settlements/settlements-page.component';

export const routes: Routes = [
  { path: '', component: DashboardPageComponent, pathMatch: 'full' },
  { path: 'groups', component: GroupsPageComponent },
  { path: 'groups/:groupId', component: GroupDetailPageComponent },
  { path: 'expenses', component: ExpensesPageComponent },
  { path: 'settlements', component: SettlementsPageComponent },
  { path: 'analytics', component: AnalyticsPageComponent },
  { path: '**', redirectTo: '' },
];
