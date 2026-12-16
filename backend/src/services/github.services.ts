import axios from "axios";
import { GITHUB_TOKEN, GITHUB_USERNAME } from "../config/env.js";

const GITHUB_GRAPHQL_URL = "https://api.github.com/graphql";

const assertAllowedUsername = (username: string) => {
  if (username !== GITHUB_USERNAME) {
    throw new Error("Error fetching data from GitHub API");
  }
};

export const getPinnedRepos = async (username: string) => {
  assertAllowedUsername(username);
  const query = `
    query($username: String!) {
      user(login: $username) {
        pinnedItems(first: 6, types: REPOSITORY) {
          nodes {
            ... on Repository {
              name
              description
              url
              stargazerCount
              owner {
                login
              }
              primaryLanguage {
                name
                color
              }
              homepageUrl
            }
          }
        }
      }
    }
  `;

  try {
    const response = await axios.post(
      GITHUB_GRAPHQL_URL,
      {
        query,
        variables: { username },
      },
      {
        headers: {
          Authorization: `Bearer ${GITHUB_TOKEN}`,
        },
        timeout: 10000,
      },
    );

    if (response.data.errors) {
      console.error("GitHub GraphQL Errors:", response.data.errors);
      throw new Error("Error fetching data from GitHub API");
    }

    return response.data.data.user.pinnedItems.nodes.map((node: any) => ({
      ...node,
      owner: node.owner?.login,
    }));
  } catch (error) {
    const e = error as { response?: { status?: number }; code?: string };
    console.error(
      "GitHub Service Error:",
      e?.response?.status ?? e?.code ?? "unknown",
    );
    throw new Error("Error fetching data from GitHub API");
  }
};

export const getRecentRepos = async (username: string) => {
  assertAllowedUsername(username);
  const query = `
    query($username: String!) {
      user(login: $username) {
        repositories(first: 10, orderBy: {field: CREATED_AT, direction: DESC}) {
          nodes {
            name
            description
            url
            stargazerCount
            owner {
              login
            }
            primaryLanguage {
              name
              color
            }
            homepageUrl
          }
        }
      }
    }
  `;

  try {
    const response = await axios.post(
      GITHUB_GRAPHQL_URL,
      {
        query,
        variables: { username },
      },
      {
        headers: {
          Authorization: `Bearer ${GITHUB_TOKEN}`,
        },
        timeout: 10000,
      },
    );

    if (response.data.errors) {
      console.error("GitHub GraphQL Errors:", response.data.errors);
      throw new Error("Error fetching recent repos from GitHub API");
    }

    return response.data.data.user.repositories.nodes.map((node: any) => ({
      ...node,
      owner: node.owner?.login,
    }));
  } catch (error) {
    const e = error as { response?: { status?: number }; code?: string };
    console.error(
      "GitHub Service Error:",
      e?.response?.status ?? e?.code ?? "unknown",
    );
    throw new Error("Error fetching data from GitHub API");
  }
};

export const getUserData = async (username: string) => {
  assertAllowedUsername(username);
  const query = `
    query($username: String!) {
      user(login: $username) {
        login
        name
        avatarUrl
        bio
        url
      }
    }
  `;

  try {
    const response = await axios.post(
      GITHUB_GRAPHQL_URL,
      {
        query,
        variables: { username },
      },
      {
        headers: {
          Authorization: `Bearer ${GITHUB_TOKEN}`,
        },
        timeout: 10000,
      },
    );

    if (response.data.errors) {
      console.error("GitHub GraphQL Errors:", response.data.errors);
      throw new Error("Error fetching user data from GitHub API");
    }

    return response.data.data.user;
  } catch (error) {
    const e = error as { response?: { status?: number }; code?: string };
    console.error(
      "GitHub Service Error:",
      e?.response?.status ?? e?.code ?? "unknown",
    );
    throw new Error("Error fetching data from GitHub API");
  }
};
