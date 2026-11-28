const fs = require('node:fs');
const projects = require('../../src/components/ProjectsGrid/projects.json');
(async () => {
  const urls = [...new Set(projects.flatMap(project => [project.source, project.url]).filter(Boolean))];
  const results = [];
  // Small batches avoid hammering public hosts.
  for (let index = 0; index < urls.length; index += 3) {
    results.push(...await Promise.all(urls.slice(index, index + 3).map(async url => {
      try {
        const response = await fetch(url, {method:'HEAD', redirect:'follow', signal:AbortSignal.timeout(15000)});
        return {url, status:response.status, destination:response.url};
      } catch (error) {
        return {url, error:error.message};
      }
    })));
  }
  fs.writeFileSync(__dirname + '/links.json', JSON.stringify(results,null,2));
  console.log(JSON.stringify(results,null,2));
})();
