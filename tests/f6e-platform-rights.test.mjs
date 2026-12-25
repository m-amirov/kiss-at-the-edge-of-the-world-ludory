import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { historicalRightsSource } from '../tools/ci-historical-rights-source.mjs';

const repo = path.resolve(import.meta.dirname, '..');
const packetPath = path.join(repo, 'docs/evidence/f6e-platform-rights-packet.json');
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

test('F6E rights packet is source-bound, complete for both ZIP receipts, and keeps legal status unverified', () => {
  const packet = JSON.parse(fs.readFileSync(packetPath, 'utf8'));
  assert.equal(packet.schemaVersion, 1);
  assert.equal(packet.source.commit, historicalRightsSource);
  // The November receipt is a historical attestation, not a mutable statement
  // about the current working tree. Verify the bytes from its pinned Git object.
  execFileSync('git', ['cat-file', '-e', `${historicalRightsSource}^{commit}`], { cwd: repo });
  assert.equal(packet.independentLegalReview, false);
  assert.equal(packet.resources.length, 89);
  assert.equal(packet.ownerConfirmation.registryBinding.resourceCount, 69);
  assert.equal(packet.ownerConfirmation.declarativeProvenanceResources.length, 69);
  assert.equal(packet.ownerConfirmation.additionalPortraitEvidenceRequired.length, 4);
  assert.equal(packet.gateRecommendation.RIGHTS_PASS, 'BLOCKED_UNVERIFIED_OWNER_AND_PORTRAIT_EVIDENCE');
  assert.equal(packet.gateRecommendation.PACKAGE_PASS, 'PASS_FACTUAL_UPDATED_ARCHIVE_BYTES_AND_MEMBERS');
  assert.equal(packet.gateRecommendation.SECURITY_ADVISORIES_PASS, 'BLOCKED_UNCONFIRMED_DEPENDENCY_SNAPSHOT');
  assert.equal(packet.gateRecommendation.RELEASE_READY, 'BLOCKED');

  const portraitPaths = new Set(packet.ownerConfirmation.additionalPortraitEvidenceRequired.map(item => item.sourcePath));
  assert.deepEqual([...portraitPaths].sort(), [
    'assets/vis-s03-damir-portrait-v2.png',
    'assets/vis-s38-alice-nick-ordinary-day-portrait-v2.png',
    'assets/vis-s39-alice-damir-cafe-portrait-v2.png',
    'assets/vis-s39-alice-damir-cafe-walk-portrait.png',
  ]);
  for (const resource of packet.resources) {
    assert.ok(resource.sourcePath);
    assert.ok(resource.rightsStatus !== 'PASS');
    assert.ok(Object.keys(resource.exports).length >= 1);
    for (const exported of Object.values(resource.exports)) {
      assert.ok(/^[a-f0-9]{64}$/.test(exported.sha256));
    }
    if (!resource.sourcePath.startsWith('generated://')) {
      if (resource.sourcePath.startsWith('assets/fonts/OFL-')) {
        assert.equal(resource.exports['yandex-games'].sha256, resource.sourceSha256);
        assert.equal(resource.exports['vk-games'].sha256, resource.sourceSha256);
        continue;
      }
      const source = execFileSync('git', ['show', `${historicalRightsSource}:game-studio/${resource.sourcePath}`],
        { cwd: repo, maxBuffer: 32 * 1024 * 1024 });
      assert.equal(sha256(source), resource.sourceSha256, resource.sourcePath);
      assert.equal(source.length, resource.sourceBytes, resource.sourcePath);
    }
  }

  for (const [target, archive] of Object.entries(packet.targets)) {
    assert.equal(archive.members.length, archive.memberCount);
    const names = archive.members.map(member => member.path);
    assert.equal(new Set(names).size, names.length);
    assert.deepEqual(names.filter(name => name.endsWith('.txt')), [
      'assets/fonts/OFL-CormorantGaramond.txt',
      'assets/fonts/OFL-Manrope.txt',
      ...(target === 'vk-games' ? ['licenses/swc-helpers.txt', 'licenses/vk-bridge.txt'] : []),
    ]);
    assert.equal(names.some(name => /lighthouse\.svg|shoreline\.svg|web-helper|web_helper|node_modules/i.test(name)), false);
    for (const name of ['assets/fonts/CormorantGaramond-wght.ttf', 'assets/fonts/Manrope-wght.ttf',
      'assets/fonts/OFL-CormorantGaramond.txt', 'assets/fonts/OFL-Manrope.txt']) {
      assert.ok(names.includes(name), `${target} missing ${name}`);
    }
  }
});

// Release-candidate evidence stays bound to the exact checked source tree; no
// current package or legal PASS is inherited from the historical F6E packet.
test('current local export evidence is source-tree bound and does not attest rights or publication', () => {
  const candidate = JSON.parse(fs.readFileSync(path.join(repo, 'docs/evidence/local-final-candidate-7dfba11.json'), 'utf8'));
  assert.equal(candidate.schemaVersion, 1);
  const tree = ref => execFileSync('git', ['rev-parse', `${ref}:game-studio`], { cwd: repo, encoding: 'utf8' }).trim();
  assert.equal(tree('HEAD'), candidate.gameStudioTree, 'candidate export must be refreshed when author source changes');
  // The proof commit can be absent in a shallow checkout; HEAD has the exact
  // source tree, and the independent report binds every source file by SHA-256.
  execFileSync('git', ['diff', '--exit-code', 'HEAD', '--', 'game-studio'], { cwd: repo });
  assert.match(candidate.sourceCommit, /^[a-f0-9]{40}$/);
  assert.equal(candidate.releaseReady, false);
  assert.equal(candidate.publicationAllowed, false);
  assert.equal(candidate.independentLegalReview, false);
  assert.equal(candidate.ownerDistributionConfirmation, true);
  assert.equal(candidate.ownerConfirmationDate, '2026-12-25');
  assert.equal(candidate.gateRecommendation.RIGHTS_PASS, 'OWNER_CONFIRMED_INDEPENDENT_LEGAL_UNVERIFIED');
  assert.equal(candidate.gateRecommendation.RELEASE_READY, 'BLOCKED');
  assert.equal(candidate.gateRecommendation.PLATFORM_PASS, 'NOT_RUN_REAL_SDK');
  const prior = JSON.parse(fs.readFileSync(path.join(repo, candidate.priorCandidateProof), 'utf8'));
  assert.equal(prior.sourceCommit, '13b529ba52f8faacc9deb178c2ec496819322f6d');
  assert.equal(prior.ownerDistributionConfirmation, false);
  assert.equal(prior.releaseReady, false);
  const reportBytes = fs.readFileSync(path.join(repo, candidate.interstitialEvidence.reportFile));
  assert.equal(sha256(reportBytes), candidate.interstitialEvidence.reportSha256);
  const interstitial = JSON.parse(reportBytes);
  assert.equal(interstitial.archiveSha256, candidate.technicalArchiveEvidence.archives.yandex.sha256);
  assert.equal(interstitial.pass, true);
  assert.deepEqual(interstitial.cases.map(item => item.label), [
    'episode2-paused-before-open', 'close-does-not-resume-overlap', 'supplemental-break',
    'cooldown-skips-episode', 'rolling-cap-skips-break', 'next-eligible-episode',
    'restore-no-ad', 'no-sdk-adv-capability',
  ]);
  assert.equal(interstitial.cases[0].audioPaused, true);
  assert.equal(interstitial.cases[1].playing, false);
  assert.equal(interstitial.cases[3].requests, 2);
  assert.equal(interstitial.cases[4].requests, 2);
  assert.equal(interstitial.cases[6].requests, 0);
  const evidence = candidate.technicalArchiveEvidence;
  assert.match(evidence.sourceDigest, /^[a-f0-9]{64}$/);
  assert.equal(evidence.sourceFilesVerified, 1134);
  assert.equal(evidence.sameWebpBytesBothTargets, true);
  assert.equal(candidate.artEvidence.activeImageFiles, candidate.artEvidence.sourceHashMatches);
  for (const archive of Object.values(evidence.archives)) {
    assert.match(archive.sha256, /^[a-f0-9]{64}$/);
    assert.ok(archive.zipBytes > 0 && archive.zipBytes <= 100_000_000);
    assert.ok(archive.expandedBytes > 0 && archive.expandedBytes <= 100_000_000);
    assert.equal(archive.decodedWebpDerivations + archive.preservedExistingWebp, candidate.artEvidence.activeImageFiles);
    assert.equal(archive.exactAudioFiles, 16);
  }
});
