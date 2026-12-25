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

// The ad-enabled December receipt is now historical; retain all its checks.
// Only the new HD report below is allowed to attest the current tree.
test('historical ad-enabled export evidence retains its original source and does not attest rights or publication', () => {
  const candidate = JSON.parse(fs.readFileSync(path.join(repo, 'docs/evidence/local-final-candidate-7dfba11.json'), 'utf8'));
  assert.equal(candidate.schemaVersion, 1);
  // Pinned historical commit/tree verified before promotion of the HD archive.
  // CI need not fetch the old multi-GB image tree to replay its receipt.
  assert.equal(candidate.sourceCommit, '7dfba111856bc8af84e987ea79ff12b769ac45bd');
  assert.equal(candidate.gameStudioTree, '590dd8bc9181655a891e18d549c1aa503a813ce8');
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

// Current package proof is independent of historical rights and ad receipts.
test('current HD local export binds the exact tree, both archive hashes, mandatory quality, and exact browser receipts', () => {
  const proof = JSON.parse(fs.readFileSync(path.join(repo, 'docs/evidence/local-final-candidate-8328372.json'), 'utf8'));
  assert.equal(proof.schemaVersion, 1);
  const tree = execFileSync('git', ['rev-parse', 'HEAD:game-studio'], { cwd: repo, encoding: 'utf8' }).trim();
  assert.equal(tree, proof.gameStudioTree, 'candidate export must be refreshed when author source changes');
  execFileSync('git', ['diff', '--exit-code', 'HEAD', '--', 'game-studio'], { cwd: repo });
  assert.equal(proof.sourceCommit, '8328372ac51e3451f210ef5a211f44a8e720e33d');
  assert.equal(proof.releaseReady, false);
  assert.equal(proof.publicationAllowed, false);
  assert.equal(proof.independentLegalReview, false);
  assert.equal(proof.ownerDistributionConfirmation, true);
  assert.equal(proof.ownerConfirmationDate, '2026-12-25');
  assert.equal(proof.gateRecommendation.RIGHTS_PASS, 'OWNER_CONFIRMED_INDEPENDENT_LEGAL_UNVERIFIED');
  assert.equal(proof.gateRecommendation.RELEASE_READY, 'BLOCKED');
  assert.equal(proof.gateRecommendation.PLATFORM_PASS, 'DRAFT_SMOKE_ONLY_NOT_MODERATION');
  const readReceipt = receipt => {
    const bytes=fs.readFileSync(path.join(repo, receipt.path));
    assert.equal(sha256(bytes), receipt.sha256);
    return JSON.parse(bytes);
  };
  const evidence = readReceipt(proof.independentArchiveReceipt);
  assert.equal(evidence.head, proof.sourceCommit);
  assert.equal(evidence.sourceDigest, proof.sourceDigest);
  assert.match(evidence.sourceDigest, /^[a-f0-9]{64}$/);
  assert.equal(evidence.sourceFilesVerified, 1226);
  assert.equal(evidence.allOriginalAssetsUnchanged, true);
  assert.equal(evidence.sameWebpBytesBothTargets, true);
  assert.equal(evidence.firstEpisodeScenes, 84);
  assert.equal(evidence.firstEpisodeBeats, 531);
  assert.equal(evidence.mandatoryAssets, 143);
  const archives = evidence.archives;
  assert.deepEqual(Object.keys(archives).sort(), ['vk', 'yandex']);
  for (const [platform, archive] of Object.entries(archives)) {
    assert.equal(archive.sha256, proof.archiveHashes[platform]);
    assert.match(archive.sha256, /^[a-f0-9]{64}$/);
    assert.ok(archive.zipBytes > 0 && archive.zipBytes <= 100_000_000);
    assert.ok(archive.expandedBytes > 0 && archive.expandedBytes <= 99_250_000);
    assert.equal(archive.imageDecodes, 1099);
    assert.equal(archive.verifiedAudioOriginalBytes, 8);
    assert.equal(archive.sourcePreservedOmittedRedundantOggs, 8);
    assert.equal(archive.tiers.episode, 141);
    assert.equal(archive.mandatory.length, 143);
    assert.equal(new Set(archive.mandatory.map(item=>item.source)).size,143);
    assert.equal(archive.mandatory.reduce((sum,item)=>sum+item.bytes,0),archive.mandatoryBytes);
    for (const item of archive.mandatory) {
      if (item.tier === 'byte-exact') {assert.equal(item.quality,null);continue;}
      assert.equal(item.tier,'episode');
      const [w,h]=item.sourceDimensions,[dw,dh]=item.dimensions;
      assert.ok(dw<=w && dh<=h);
      assert.equal(Math.max(dw,dh),Math.min(Math.max(w,h),w>=h?1600:1440));
      assert.equal(item.quality,w>=h?80:78);
    }
  }
  assert.deepEqual(archives.yandex.mandatory,archives.vk.mandatory);
  const browser = readReceipt(proof.firstEpisodeBrowserReceipt);
  assert.equal(browser.head,proof.sourceCommit);
  assert.equal(browser.archiveSha256,archives.yandex.sha256);
  assert.equal(browser.sourceDigest,evidence.sourceDigest);
  assert.equal(browser.required,143);
  assert.deepEqual(browser.cases.map(item=>item.config.id),['desktop-ru-a','mobile-en-b','mobile-ru-c-banner-reserve']);
  assert.deepEqual(browser.cases.map(item=>item.config.index).sort(),[0,1,2]);
  assert.equal(browser.cases.reduce((sum,item)=>sum+item.actions,0),1502);
  for(const item of browser.cases){assert.equal(item.pass,true);assert.equal(item.autosaveAndMenuPass,true);assert.equal(item.end,'s05-intro-01');assert.deepEqual(item.errors,[]);assert.deepEqual(item.network,[]);assert.ok(item.inputPass);}
  const interstitial=readReceipt(proof.interstitialReceipt);
  assert.equal(interstitial.archiveSha256,archives.yandex.sha256);
  assert.equal(interstitial.pass,true);
  assert.deepEqual(interstitial.cases.map(item=>item.label),['episode2-paused-before-open','close-does-not-resume-overlap','supplemental-break','cooldown-skips-episode','rolling-cap-skips-break','next-eligible-episode','restore-no-ad','no-sdk-adv-capability']);
  assert.equal(interstitial.cases[0].audioPaused,true);
  assert.equal(interstitial.cases[1].playing,false);
  assert.equal(interstitial.cases[3].requests,2);
  assert.equal(interstitial.cases[4].requests,2);
  assert.equal(interstitial.cases[6].requests,0);
});
