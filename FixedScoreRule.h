#pragma once
#include "Scoring.h"

class FixedScoreRule : public Scoring
{
private:
    int points;

public:
    FixedScoreRule (int points) : points(points) {}

    int calculateScore (const Card& card, const Forest& forest) const override
    {
        return points;
    }
};