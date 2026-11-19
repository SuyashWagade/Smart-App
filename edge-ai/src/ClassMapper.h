#pragma once

#include <string>

/// Metadata returned by ClassMapper for a given YOLO class ID.
struct ClassInfo {
    std::string label;
    std::string binColor;       ///< "YELLOW" | "RED" | "WHITE" | "BLUE"
    std::string cpcbCategory;
    bool        requiresExtraCheck{false}; ///< sharps + chemo always need extra check
};

/// Maps YOLO class indices to medical-waste categories per CPCB BMW Rules 2016.
class ClassMapper {
public:
    ClassMapper();

    /// Returns ClassInfo for classId.  Falls back to a "unknown" entry if
    /// classId is out of range.
    ClassInfo getInfo(int classId) const;

    /// True when the item needs manual review:
    ///   - requiresExtraCheck flag is set, OR
    ///   - confidence < threshold (uncertain prediction)
    bool requiresManualReview(int classId, float confidence, float threshold) const;

    static constexpr int NUM_CLASSES = 10;

private:
    ClassInfo m_map[NUM_CLASSES];
};
