import fetch from 'node-fetch';
import { LanguageStat } from './types';

// types for GitHub API responses
type GitHubRepo = {
    name: string;
    owner: {login: string};
    fork: boolean;
}

type LanguageResponse = {
    [language: string]: number;
}

// parallel fetching of language stats for all repos, then aggregate totals
async function fetchLanguageStats(username: string): Promise<LanguageStat[]> {
    console.log('token:', process.env.GITHUB_TOKEN?.slice(0, 10));
    const response = await fetch(`https://api.github.com/users/${username}/repos`, {
        headers: {
            Authorization: `token ${process.env.GITHUB_TOKEN}`
        }
    });
    const repos: GitHubRepo[] = await response.json() as GitHubRepo[];
    console.log(repos);

    // fetch language stats for each repo in parallel
    const languageStats = await Promise.all(
        repos.filter(repo => !repo.fork).map(repo => fetch(`https://api.github.com/repos/${repo.owner.login}/${repo.name}/languages`, {
            headers: {
                Authorization: `token ${process.env.GITHUB_TOKEN}`
            }
        }).then(res => res.json() as Promise<LanguageResponse>)
    ));
    // flatten array of lang stat objects to single map of language to total bytes
    const totals = new Map<string, number>();
    for (const langObj of languageStats) {
        for (const [lang, bytes] of Object.entries(langObj)) {
            totals.set(lang, (totals.get(lang) ?? 0) + bytes);
        }
    }
    // convert totals map to array of LanguageStat objects
    return Array.from(totals.entries()).map(([name, bytes]) => ({ name, bytes }));
}

export { fetchLanguageStats };