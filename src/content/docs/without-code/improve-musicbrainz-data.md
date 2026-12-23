---
title: Improve MusicBrainz data
description: Add and fix the MusicBrainz data Music Assistant uses to recognize your music, and read the hints it logs about what is missing.
sidebar:
  order: 7
---

[MusicBrainz](https://musicbrainz.org) is a free music encyclopedia that anyone can edit, and Music Assistant uses it to recognize your music. This page shows how to read the hints Music Assistant logs and how to add or fix what is missing. Every fix helps all Music Assistant users, and everyone else who uses MusicBrainz.

You need a free [MusicBrainz account](https://musicbrainz.org/register) to make edits.

## Why MusicBrainz matters

Music Assistant uses MusicBrainz to:

- **identify** your artists, albums and tracks, so the same item from two sources becomes one item in your library
- **link** items to your other music services, using the streaming links stored on MusicBrainz
- **fill in details** such as life dates, countries and the year a recording was made
- **organize classical music** by composer and work

Music Assistant finds items on MusicBrainz in this order: the MusicBrainz IDs in your file tags, the streaming links on MusicBrainz, barcodes and ISRC codes, and finally a search by name. The first three are reliable. A name search is not, so adding links and codes on MusicBrainz makes the biggest difference.

## What the log hints mean

When Music Assistant cannot find something on MusicBrainz, it often writes a hint in the log with a link to fix it. Most hints are written once while the server runs. Some are only shown with debug logging turned on.

| Hint in the log | Log level | What to do |
|:--|:--|:--|
| `Artist "..." is not on MusicBrainz through <link>, so it cannot be told apart from the other "..." on <service>; add <link> to their MusicBrainz page: ...` | Info | Your service has two artist pages with the same name, and Music Assistant can only keep them apart when MusicBrainz knows which artist each page belongs to. Check which artist this page belongs to, then [add the streaming link](#add-streaming-links) to that artist's MusicBrainz page. The hint links a MusicBrainz search for the name, and also the other artist's page when that one is already known. |
| `Artist "..." cannot be told apart from the other "..." on <service>, because <link> is linked to more than one MusicBrainz artist; remove it from the one it does not belong to: ...` | Info | The same streaming link is on more than one artist's MusicBrainz page. Open each page from the hint, select **Edit**, and remove the link under **External links** from the artist it does not belong to. |
| `MusicBrainz relates <link> to the artist '...' (...), whose name differs from '...'. The link may be wrong. If so, correct it on MusicBrainz, then refresh the artist.` | Info | MusicBrainz has your service's link on an artist with another name. That is often right, such as for an artist known under two names. Open the artist page from the hint. If the link belongs to another artist, [move the link to the right artist](#move-a-link-to-the-right-artist). |
| `Album "..." has ISRCs MusicBrainz lacks, add them all at once with MagicISRC: ...` | Debug | The link opens MagicISRC with the release and your tracks' codes filled in. Check that the codes line up with the tracks and submit. See [Add ISRC codes with MagicISRC](#add-isrc-codes-with-magicisrc). |
| `MusicBrainz links album "..." on <service> to release ..., but the lengths of tracks ... (counted across discs) differ; if <service> plays another version, remove the link from the release` | Debug | The tracks are still matched, because the release links the album. Compare the listed tracks with the release. If the service has another version, such as a remaster, move the link to the right release, or [add that version with Harmony](#add-a-missing-album-with-harmony). |
| `Album "..." on <service> has the track count of MusicBrainz release ..., but the lengths of tracks ... (counted across discs) differ; it may be another edition on <service> or a wrong length on MusicBrainz, compare with another service` | Debug | Only the tracks whose length agrees and whose title or ISRC code matches are linked, because the release does not link the album. Compare the listed lengths with another service. If MusicBrainz has a wrong length, fix it. If the service has the same version, [add its streaming link](#add-streaming-links) to the release. If it has another version, [add that version with Harmony](#add-a-missing-album-with-harmony). |

### Hints for classical music

These hints are for the albums, tracks and works of the Classical view.

| Hint in the log | Log level | What to do |
|:--|:--|:--|
| `Album "..." (barcode ...) is not on MusicBrainz, add it for example with Harmony: ...`<br />`Album "..." is not on MusicBrainz, add it for example with Harmony: ...` | Info | The link opens Harmony with the album filled in. See [Add a missing album with Harmony](#add-a-missing-album-with-harmony). |
| `Album "..." (barcode ...) is on MusicBrainz as release "...", but its title differs, so it is not used; correct the release or the album's tags: ...` | Info | The barcode matches, but the title or the first artist does not. Open the release from the hint. If it is your album, correct the title or artist on MusicBrainz or in your tags. For an album from a streaming service, you can also [add its link](#add-streaming-links) to the release. |
| `Classical tracks of album "..." are not linked to a work on MusicBrainz (... of ...), link their recordings to their works: ...` | Info | The link opens the relationship editor of the release. See [Link a recording to its work](#link-a-recording-to-its-work). |
| `Track "..." stays on work "...", while MusicBrainz links its recording to "..."; check the work tags of the file or the work link of the recording: ...` | Info | Your file and MusicBrainz name different works. When MusicBrainz is right, tag the file again. When your file is right, correct the work link of the recording. |
| `MusicBrainz work "..." looks like a part of "..." but is not linked to it, add its "part of" relationship, or merge it into the same part listed there; its other parts may need the same: ...` | Info | See [Put the movements under their work](#put-the-movements-under-their-work). |
| `Composer "..." is not on MusicBrainz through <link>, add <link> to their MusicBrainz page: ...` | Info | [Add the streaming link](#add-streaming-links) to the composer's MusicBrainz page. |
| `Classical track "..." is not linked to a work on MusicBrainz, link its recording to its work: ...` | Debug | The same as the album hint above, for one track. |
| `Recording of "..." names no performers on MusicBrainz, add them: ...` | Debug | See [Add the performers of a recording](#add-the-performers-of-a-recording). |
| `Performer "..." of "..." is probably MusicBrainz artist "...", add <link> to their MusicBrainz page: ...` | Debug | Check that both are the same person or group, then [add the streaming link](#add-streaming-links). |

## Add a missing album with Harmony

[Harmony](https://harmony.pulsewidth.org.uk) reads an album from Spotify, Tidal, Qobuz, Deezer, Apple Music and other services, and fills in the MusicBrainz "Add release" form for you. It also adds the album's streaming links, barcode and ISRC codes.

1. Go to Harmony and paste the album's streaming link or barcode.
2. Check what Harmony found. It compares the services and warns when they disagree.
3. Select **Import into MusicBrainz**.
4. MusicBrainz opens with the album filled in. Check that the artists are linked to the right MusicBrainz artists, then enter a short note on where the data came from and submit.
5. Back in Harmony, follow its suggestions to add any missing links and ISRC codes.

## Add streaming links

Music Assistant links artists and albums to your services through the links on their MusicBrainz page.

1. Find the artist or release on [MusicBrainz](https://musicbrainz.org).
2. Select **Edit**.
3. Under **External links**, paste the artist's or album's Spotify, Tidal, Qobuz, Deezer, Apple Music or YouTube Music link, and select the type if needed.
4. Submit the edit.

A link on a release also helps match the album's tracks. When the release links your album and the service has the same number of tracks, Music Assistant matches them to the release in order, even when their titles or some lengths differ.

> [!TIP]
> [Harmony](https://harmony.pulsewidth.org.uk) can also add the links for a release that already exists on MusicBrainz. Paste the release's streaming link in Harmony and follow its suggestions.

Single tracks can have a link too. Open the recording on MusicBrainz, select **Edit**, and add the track's link under **External links** (for example `https://open.spotify.com/track/...`). Music Assistant checks a track's links before its ISRC code, so this identifies the track even when its title differs from MusicBrainz. It is most useful for a track that has no ISRC code. It takes one edit per track, so ISRC codes are usually the quicker way for a whole album.

## Merge duplicate releases

MusicBrainz sometimes has the same album twice, as two releases with the same tracks and barcode. When your service's album link is on both, Music Assistant cannot tell which one is your album. It uses neither, so the album is often not identified at all.

1. Search MusicBrainz for the album and open its release group. It lists every release of the album.
2. Compare the releases that have your service's link. If the tracks, lengths, barcode, country and date are the same, they are duplicates. If they differ, they are different editions: remove the link from the release that is not your album instead.
3. Select the duplicates in the release group's list and select **Add selected releases for merging**.
4. On the merge page, choose the release to keep, usually the one with more data, and the merge strategy **Merge mediums and recordings**.
5. Submit the edit.

## Move a link to the right artist

When a streaming link of an artist is on the wrong artist's MusicBrainz page, or is missing, Music Assistant can match the artist to the wrong artist and show that artist's biography and photos. See <a href="https://www.music-assistant.io/faq/troubleshooting/#an-artist-shows-the-biography-or-photos-of-another-artist" target="_blank" rel="noopener noreferrer">An artist shows the biography or photos of another artist</a> for how to spot it and what to do in Music Assistant after your edit.

**The link is on the wrong artist.** A streaming link of your artist is on another artist's MusicBrainz page.

1. Open the MusicBrainz artist named in the log, select **Edit**, and remove the link under **External links**.
2. Open the right artist on MusicBrainz, select **Edit**, and add the link under **External links**. If the artist is not on MusicBrainz, add it first.

**The link is missing.** Your artist has no streaming link on MusicBrainz, so Music Assistant matched it by name alone and picked another artist with the same name.

1. Open the right artist on MusicBrainz, select **Edit**, and add your artist's links for the services you use under **External links**. If the artist is not on MusicBrainz, add it first.

> [!NOTE]
> Move a wrong link to the right artist rather than only removing it. While a link is on no MusicBrainz artist, Music Assistant cannot tell that the stored artist is wrong, so it keeps it.

## Add ISRC codes with MagicISRC

An ISRC is a code that identifies a recording. Music Assistant uses it to match streaming tracks to MusicBrainz. [MagicISRC](https://magicisrc.kepstin.ca) adds the codes for a whole release in one go.

When the album is already in your library, turn on debug logging and look for the `has ISRCs MusicBrainz lacks` hint. Its link opens MagicISRC with the codes filled in, so you can go straight to step 5.

1. Open MagicISRC and paste the link or ID of your MusicBrainz release.
2. Connect your MusicBrainz account when MagicISRC asks for it.
3. Get the codes of the tracks:
    - For a Spotify or Deezer album, paste its link into a web tool such as [Chartmetric ISRC Finder](https://chartmetric.com/isrc-finder-lookup) or [Soundcharts ISRC Finder](https://soundcharts.com/en/isrc-finder). It lists the 12-character codes.
    - For Tidal, Qobuz or Apple Music, search Chartmetric ISRC Finder for the artist name and the track or album title.
    - Copy the list of codes.
4. Paste the codes into the input box on MagicISRC.
5. Check that each code lines up with the right track.
6. Submit the codes to MusicBrainz.

> [!TIP]
> If you edit music data often, install a userscript manager such as Tampermonkey and add the MusicBrainz Enhanced Tracklist (MET) userscript. It adds a **Send to MagicISRC** button to the web players of Spotify, Deezer, Apple Music and Tidal.

## Link a recording to its work

For classical music, a recording needs a link to the work it performs. This gives Music Assistant the composer, the work and its movements.

1. Open the release on MusicBrainz and select **Edit relationships**.
2. Select the tracks, then **Batch-add new works** to link them to existing works or create new ones.
3. For a movement, link the recording to the movement's work. The movement work should itself be a part of the main work.
4. Submit the edit.

Search for the work before you create a new one. Most well-known works are already on MusicBrainz, with all their movements.

Some works are on MusicBrainz in several versions, such as the general work and one edition of it. Link all recordings of one performance to the movements of the same version. Otherwise Music Assistant shows one performance under two works with the same name.

## Put the movements under their work

Music Assistant takes the list of movements, and the acts and arias of an opera, from the parts of a work on MusicBrainz. A movement that is not a part of its work shows up as a work of its own.

1. Open the main work on MusicBrainz and look at the parts it lists.
2. If the same movement is already listed there, merge your movement's work into it.
3. If it is not listed, open the movement's work, select **Edit**, and add a **parts** relationship to the main work.
4. Check that the parts of the main work are in the right order, then submit the edit.

## Add the performers of a recording

Music Assistant reads the conductor, orchestra, choir and soloists of a classical recording from its relationships on MusicBrainz, and also the year it was recorded.

1. Open the release on MusicBrainz and select **Edit relationships**.
2. Select the tracks the performers play on.
3. Add a relationship from the recordings to each artist, such as conductor, orchestra, or instrument with the instrument they play.
4. If you know when it was recorded, add the date to these relationships.
5. Name your source, such as the booklet, and submit the edit.

## Merge duplicate recordings

The same performance is often released many times, and MusicBrainz sometimes has a separate recording for each release. One copy can then have the performers and the work while the other has nothing. Merging them gives both releases the same details.

1. Make sure it is the same performance. The performers, the year and the length should agree.
2. Open each recording on MusicBrainz and select **Merge** in the sidebar.
3. When all copies are in the list, choose the recording to keep, usually the one with more data.
4. Submit the edit.

Do not merge a live recording with a studio recording, or two different performances by the same artists.

## Add another spelling of a composer's name

Composers are spelled in many ways, such as Tchaikovsky and Tschaikowsky. Music Assistant joins a spelling to the right composer when MusicBrainz lists it as an alias of that composer and of nobody else.

1. Open the composer on MusicBrainz and select the **Aliases** tab.
2. If the spelling is missing, select **Add a new alias**.
3. Enter the name and submit the edit.

Do not add a family name on its own, such as Bach or Strauss, because several composers share it.

## Tag your local files with Picard

[MusicBrainz Picard](https://picard.musicbrainz.org) writes the MusicBrainz IDs into your files, which is the most reliable way for Music Assistant to recognize them.

1. Install Picard and add your music folder.
2. **Cluster** the files, then **Lookup** or **Scan** to match them to MusicBrainz releases.
3. Check each match, then **Save**.

For classical music, turn on these options before you save:

- **Options > Metadata > Use track relationships** and **Use release relationships**. These add composers, conductors, performers and works.
- The option that writes the movement tags (Movement Name, Movement Number and Movement Count).

If Picard cannot find your album, add it to MusicBrainz first with [Harmony](https://harmony.pulsewidth.org.uk).

## When Music Assistant sees your edit

Not right away.

- Music Assistant reads MusicBrainz through its own copy of the database. This copy follows musicbrainz.org with a delay.
- Answers from MusicBrainz are kept for up to 30 days.
- **Refresh item** on an artist asks MusicBrainz again which artist its link belongs to, without waiting for a kept answer to expire.
- Some edits go to a vote, which can take up to 7 days before the edit is applied.
- Items that were not found are looked up again later on their own. Use **Update metadata** on an album or artist to try again sooner.
- For classical music, use **Update metadata** on the album after you change a recording, and **Refresh item** on the work after you change a work or its parts.

> [!NOTE]
> Only add data you can check, such as the album cover, the streaming service or the booklet. Read the [MusicBrainz style guidelines](https://musicbrainz.org/doc/Style) before bigger edits, and the [classical style guide](https://musicbrainz.org/doc/Style/Classical) for classical releases.
