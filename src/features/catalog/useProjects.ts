import { useQuery } from '@tanstack/react-query';
import { catalogApi } from './catalog.api';
import type { ProjectsFilter } from './catalog.types';

export function useProjects(filter: ProjectsFilter = {}) {
    return useQuery({
        queryKey: ['projects', filter.directionSlug ?? '', filter.categorySlug ?? '', Boolean(filter.featuredOnly)],
        queryFn: () => catalogApi.getProjects(filter),
        staleTime: 60 * 1000,
    });
}

export function useProjectBySlug(slug?: string) {
    return useQuery({
        queryKey: ['project', slug],
        queryFn: () => catalogApi.getProjectBySlug(slug!),
        enabled: Boolean(slug),
    });
}