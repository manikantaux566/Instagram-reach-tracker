function isValidNumber(value) {
    if (
      value === "" ||
      value === null ||
      value === undefined
    ) {
      return true;
    }
  
    const number = Number(value);
  
    return (
      Number.isFinite(number) &&
      number >= 0
    );
  }
  
  export function validateContent(
    form = {}
  ) {
    const errors = {};
  
    if (!form.date) {
      errors.date =
        "Published date is required.";
    }
  
    if (!form.contentType) {
      errors.contentType =
        "Select a content type.";
    }
  
    if (
      form.reach === "" ||
      form.reach === null ||
      form.reach === undefined
    ) {
      errors.reach =
        "Reach is required.";
    } else if (
      !isValidNumber(form.reach)
    ) {
      errors.reach =
        "Reach must be a positive number.";
    }
  
    const numericFields = [
      "views",
      "impressions",
      "likes",
      "comments",
      "shares",
      "saves",
      "profileVisits",
      "followersGained",
      "follows",
      "unfollows",
      "duration",
    ];
  
    numericFields.forEach((field) => {
      if (!isValidNumber(form[field])) {
        errors[field] =
          "Value cannot be negative.";
      }
    });
  
    const reach = Number(form.reach) || 0;
    const impressions =
      Number(form.impressions) || 0;
  
    if (
      impressions > 0 &&
      reach > impressions
    ) {
      errors.impressions =
        "Impressions should normally be greater than or equal to reach.";
    }
  
    const likes = Number(form.likes) || 0;
    const comments =
      Number(form.comments) || 0;
    const shares =
      Number(form.shares) || 0;
    const saves =
      Number(form.saves) || 0;
  
    const totalEngagement =
      likes +
      comments +
      shares +
      saves;
  
    if (
      reach > 0 &&
      totalEngagement > reach
    ) {
      errors.likes =
        "Total engagement cannot exceed reach.";
    }
  
    return {
      isValid:
        Object.keys(errors).length === 0,
  
      errors,
    };
  }
  
  export default validateContent;