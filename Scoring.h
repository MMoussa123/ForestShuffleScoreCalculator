#pragma once

#include "Forest.h"

class Card;
class Forest;

class Scoring {
public:
    virtual int calculateScore(const Card& card, const Forest& forest) const = 0;

    virtual ~Scoring() = default;
};