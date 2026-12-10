import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '../abstraction/ProtectedRoute';
import { ArticleDetailsPage } from '../pages/ArticleDetailsPage';
import { ArticlesPage } from '../pages/ArticlesPage';
import { CatalogPage } from '../pages/CatalogPage';
import { ContactsPage } from '../pages/ContactsPage';
import { FaqPage } from '../pages/FaqPage';
import { HomePage } from '../pages/HomePage';
import { ProjectDetailsPage } from '../pages/ProjectDetailsPage';
import { WorkDetailsPage } from '../pages/WorkDetailsPage';
import { WorksPage } from '../pages/WorksPage';
import { AdminCatalogPage } from '../pages/admin/AdminCatalogPage';
import { AdminContentPage } from '../pages/admin/AdminContentPage';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { AdminLoginPage } from '../pages/admin/AdminLoginPage';
import { AdminPortfolioPage } from '../pages/admin/AdminPortfolioPage';
import { AdminRequestsPage } from '../pages/admin/AdminRequestsPage';
import { AdminUsersPage } from '../pages/admin/AdminUsersPage';
import { AdminLayout } from './AdminLayout';
import { MainLayout } from './MainLayout';

export function AppRouter() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Публичный сайт */}
                <Route element={<MainLayout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/catalog" element={<CatalogPage />} />
                    <Route path="/projects/:slug" element={<ProjectDetailsPage />} />
                    <Route path="/works" element={<WorksPage />} />
                    <Route path="/works/:slug" element={<WorkDetailsPage />} />
                    <Route path="/articles" element={<ArticlesPage />} />
                    <Route path="/articles/:slug" element={<ArticleDetailsPage />} />
                    <Route path="/faq" element={<FaqPage />} />
                    <Route path="/contacts" element={<ContactsPage />} />
                </Route>

                {/* Вход в админ-панель */}
                <Route path="/admin/login" element={<AdminLoginPage />} />

                {/* Защищённый контур админ-панели */}
                <Route element={<ProtectedRoute />}>
                    <Route path="/admin" element={<AdminLayout />}>
                        <Route index element={<AdminDashboardPage />} />
                        <Route path="requests" element={<AdminRequestsPage />} />
                        <Route path="catalog" element={<AdminCatalogPage />} />
                        <Route path="portfolio" element={<AdminPortfolioPage />} />
                        <Route path="content" element={<AdminContentPage />} />

                        {/* Только для superadmin */}
                        <Route element={<ProtectedRoute allowedRoles={['superadmin']} />}>
                            <Route path="users" element={<AdminUsersPage />} />
                        </Route>
                    </Route>
                </Route>

                <Route path="*" element={<HomePage />} />
            </Routes>
        </BrowserRouter>
    );
}