import { useEffect, useState, useRef, useMemo } from "react";
import ActivityCalendar from "react-activity-calendar";
import * as htmlToImage from "html-to-image";
import { LuFileJson, LuRefreshCw, LuRefreshCwOff } from "react-icons/lu";
import { TbFileTypePng } from "react-icons/tb";
import logo from "../assets/git-pulse.svg";

const ContributionHeatmap = () => {
  const [usernameInput, setUsernameInput] = useState("");
  const [username, setUsername] = useState("");
  const [contributions, setContributions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedCell, setSelectedCell] = useState(null);
  const calendarContainerRef = useRef(null);

  useEffect(() => {
    if (!username) return;

    const fetchContributions = async () => {
      setLoading(true);
      setError(null);
      setSelectedCell(null);
      setContributions([]);

      try {
        const res = await fetch(
          `https://github-contributions-api.jogruber.de/v4/${username}`
        );
        if (!res.ok) {
          throw new Error("User not found or API error");
        }
        const data = await res.json();
        if (!data.contributions || data.contributions.length === 0) {
          setError("No contributions found for this user.");
          setContributions([]);
        } else {
          setContributions(data.contributions);
        }
      } catch (error) {
        console.error("Error fetching contributions:", error);
        setError(error.message || "Failed to load contributions.");
      } finally {
        setLoading(false);
      }
    };

    fetchContributions();
  }, [username]);

  const onCalendarClick = (e) => {
    const target = e.target;
    if (target.tagName === "rect" && target.dataset.date) {
      const date = target.dataset.date;
      const matched = contributions.find((d) => d.date === date) || { date, count: 0 };
      setSelectedCell(matched);
    }
  };

  const onInputChange = (e) => {
    const value = e.target.value.trim();
    setUsernameInput(value);
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (usernameInput && usernameInput !== username) {
      setUsername(usernameInput);
    }
  };

  const downloadJSON = () => {
    if (contributions.length === 0) return;
    const blob = new Blob([JSON.stringify(contributions, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    downloadFile(url, `${username}-contributions.json`);
  };

  const downloadFile = (url, filename) => {
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const downloadImage = () => {
    if (!calendarContainerRef.current) return;

    htmlToImage
      .toPng(calendarContainerRef.current, {
        backgroundColor: "#000000",
        pixelRatio: 2,
        filter: (node) => !(node.tagName === "BUTTON"),
      })
      .then((dataUrl) => {
        const link = document.createElement("a");
        link.download = `${username}-contributions.png`;
        link.href = dataUrl;
        link.click();
      })
      .catch((err) => {
        console.error("Failed to export image", err);
        alert("Failed to download image.");
      });
  };

  const years = useMemo(() => {
    const set = new Set(contributions.map((d) => d.date.substring(0, 4)));
    return Array.from(set).map(Number).sort((a, b) => b - a);
  }, [contributions]);

  return (
    <div className="flex flex-col items-center p-4 sm:p-6 md:p-10 bg-black min-h-screen text-white">
      <h3 className="flex items-center justify-center gap-3 text-2xl sm:text-2xl font-bold mb-6 text-white">
        <img height="40" width="40" src={logo} alt="GitPulse Logo" />
        GitPulse
      </h3>

      <form onSubmit={onSubmit} className="mb-6 flex gap-3 w-full max-w-md">
        <input
          type="text"
          placeholder="Enter GitHub username"
          value={usernameInput}
          onChange={onInputChange}
          className="flex-grow px-4 py-2 rounded border border-zinc-700 bg-zinc-900 text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
          aria-label="GitHub username"
          autoComplete="off"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 rounded font-semibold transition"
        >
          {loading ? (<LuRefreshCwOff />) : (<LuRefreshCw />)}
        </button>
      </form>

      {contributions.length > 0 && !loading && !error && (
        <div className="mb-8 flex flex-col sm:flex-row gap-4 max-w-md w-full">
          <button
            onClick={downloadJSON}
            className="flex items-center justify-center gap-2 flex-grow bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium shadow transition"
          >
            <LuFileJson className="text-lg" />
            <span>Download JSON</span>
          </button>
          <button
            onClick={downloadImage}
            className="flex items-center justify-center gap-2 flex-grow bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg font-medium shadow transition"
          >
            <TbFileTypePng className="text-lg" />
            <span>Download PNG</span>
          </button>
        </div>
      )}

      {error && (
        <div className="mb-6 text-red-500 font-medium max-w-md text-center">{error}</div>
      )}

      {selectedCell && (
        <div className="mb-8 w-full max-w-md bg-zinc-800 border border-zinc-700 rounded p-4 text-sm text-white">
          <div>
            <span className="font-medium">Date:</span> {selectedCell.date}
          </div>
          <div>
            <span className="font-medium">Count:</span> {selectedCell.count} contribution
            {selectedCell.count !== 1 ? "s" : ""}
          </div>
        </div>
      )}

      {loading && (
        <div className="text-white p-6 text-center bg-zinc-900 rounded w-full max-w-md">
          Loading contributions for "{username}"...
        </div>
      )}

      {!loading && contributions.length > 0 && (
        <div
          className="w-full flex flex-col gap-12 items-center overflow-x-auto"
          ref={calendarContainerRef}
          onClick={onCalendarClick}
        >
          <p className="text-left font-bold text-2xl mb-4 text-purple-400 select-text">
            @{username}
          </p>
          {years.map((year) => {
            const yearData = contributions.filter((d) =>
              d.date.startsWith(`${year}-`)
            );
            if (yearData.length === 0) return null;

            return (
              <div key={year} className="flex flex-col items-center w-full">
                <h3 className="text-xl sm:text-2xl font-semibold mb-4">{year}</h3>
                <ActivityCalendar
                  data={yearData}
                  colorScheme="dark"
                  blockSize={14}
                  blockRadius={2}
                  blockMargin={3}
                  fontSize={14}
                  renderBlock={(block, activity) => (
                    <g>
                      <title>
                        {activity.date} : {activity.count} contribution
                        {activity.count !== 1 ? "s" : ""}
                      </title>
                      {block}
                    </g>
                  )}
                  theme={{
                    dark: ["#161b22", "#5c4d7d", "#7a67a9", "#b289d4", "#e0c3f5"],
                  }}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ContributionHeatmap;
